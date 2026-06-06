import {
  FREE_WEEKLY_SUMMARY_LIMIT,
  type HistoryEntry,
  type ProcessThreadRequest,
  type ProcessThreadResponse,
  type ThreadInsight,
  type UserProfile,
} from "@inbox-lenz/shared";
import { and, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { emailThreads, threadSummaries, usageDaily, users } from "../db/schema.js";
import { cacheGet, cacheSet } from "./cache.js";
import { hashMessages } from "./email-parser.js";

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Monday–Sunday week boundaries in UTC (YYYY-MM-DD). */
function currentWeekRangeUtc(): { start: string; end: string } {
  const now = new Date();
  const day = now.getUTCDay();
  const daysFromMonday = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setUTCDate(now.getUTCDate() - daysFromMonday);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  return {
    start: monday.toISOString().slice(0, 10),
    end: sunday.toISOString().slice(0, 10),
  };
}

export async function ensureUser(
  clerkId: string,
  email: string,
): Promise<typeof users.$inferSelect> {
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId))
    .limit(1);
  if (existing) return existing;

  const [created] = await db.insert(users).values({ clerkId, email }).returning();
  return created;
}

async function getSummariesThisWeek(userId: string): Promise<number> {
  const { start, end } = currentWeekRangeUtc();
  const rows = await db
    .select({ summaryCount: usageDaily.summaryCount })
    .from(usageDaily)
    .where(
      and(
        eq(usageDaily.userId, userId),
        gte(usageDaily.date, start),
        lte(usageDaily.date, end),
      ),
    );
  return rows.reduce((sum, row) => sum + row.summaryCount, 0);
}

async function incrementUsage(userId: string): Promise<number> {
  const date = todayUtc();
  const [row] = await db
    .insert(usageDaily)
    .values({ userId, date, summaryCount: 1 })
    .onConflictDoUpdate({
      target: [usageDaily.userId, usageDaily.date],
      set: { summaryCount: sql`${usageDaily.summaryCount} + 1` },
    })
    .returning();
  return row.summaryCount;
}

function summariesRemainingForFree(used: number): number {
  return Math.max(0, FREE_WEEKLY_SUMMARY_LIMIT - used);
}

export async function getUserProfile(
  user: typeof users.$inferSelect,
): Promise<UserProfile> {
  const count = await getSummariesThisWeek(user.id);
  return {
    id: user.id,
    email: user.email,
    plan: user.plan,
    summariesThisWeek: count,
    summariesLimit: user.plan === "pro" ? -1 : FREE_WEEKLY_SUMMARY_LIMIT,
  };
}

export async function updateThreadWithInsight(
  userId: string,
  externalThreadId: string,
  insight: ThreadInsight,
  messagesHash: string,
): Promise<void> {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return;

  const [thread] = await db
    .select()
    .from(emailThreads)
    .where(
      and(
        eq(emailThreads.externalThreadId, externalThreadId),
        eq(emailThreads.userId, userId),
      ),
    )
    .limit(1);

  if (!thread) return;

  await db.insert(threadSummaries).values({
    threadId: thread.id,
    tldr: insight.tldr,
    owners: insight.owners,
    deadlines: insight.deadlines,
    actionItems: insight.actionItems,
    contradictions: insight.contradictions,
    unresolvedQuestions: insight.unresolvedQuestions,
    replyDrafts: insight.replyDrafts,
    historicalContext: insight.historicalContext,
    rawMessagesHash: messagesHash,
  });

  if (user.plan === "free") {
    await incrementUsage(userId);
  }
}

export async function processThread(
  user: typeof users.$inferSelect,
  body: ProcessThreadRequest,
): Promise<ProcessThreadResponse & { messagesHash: string }> {
  const messagesHash = hashMessages(body.messages);
  const cacheKey = `insight:${user.id}:${body.provider}:${body.threadId}:${messagesHash}`;

  const cachedInsight = await cacheGet<ThreadInsight>(cacheKey);
  if (cachedInsight) {
    const count = await getSummariesThisWeek(user.id);
    return {
      insight: cachedInsight,
      cached: true,
      summariesRemaining: user.plan === "pro" ? null : summariesRemainingForFree(count),
      messagesHash,
    };
  }

  const [existingThread] = await db
    .select()
    .from(emailThreads)
    .where(
      and(
        eq(emailThreads.userId, user.id),
        eq(emailThreads.externalThreadId, body.threadId),
        eq(emailThreads.provider, body.provider),
      ),
    )
    .limit(1);

  let dbThread = existingThread;

  if (!dbThread) {
    const [created] = await db
      .insert(emailThreads)
      .values({
        userId: user.id,
        externalThreadId: body.threadId,
        subject: body.subject,
        provider: body.provider,
        messageCount: body.messages.length,
      })
      .returning();
    dbThread = created;
  } else {
    await db
      .update(emailThreads)
      .set({
        subject: body.subject,
        messageCount: body.messages.length,
        updatedAt: new Date(),
      })
      .where(eq(emailThreads.id, dbThread.id));
  }

  const [existingSummary] = await db
    .select()
    .from(threadSummaries)
    .where(
      and(
        eq(threadSummaries.threadId, dbThread.id),
        eq(threadSummaries.rawMessagesHash, messagesHash),
      ),
    )
    .orderBy(desc(threadSummaries.createdAt))
    .limit(1);

  if (existingSummary) {
    const insight = summaryRowToInsight(body.threadId, existingSummary);
    await cacheSet(cacheKey, insight);
    const count = await getSummariesThisWeek(user.id);
    return {
      insight,
      cached: true,
      summariesRemaining: user.plan === "pro" ? null : summariesRemainingForFree(count),
      messagesHash,
    };
  }

  if (user.plan === "free") {
    const used = await getSummariesThisWeek(user.id);
    if (used >= FREE_WEEKLY_SUMMARY_LIMIT) {
      throw new Error("WEEKLY_LIMIT_REACHED");
    }
  }

  const count = await getSummariesThisWeek(user.id);
  return {
    insight: null as any,
    cached: false,
    summariesRemaining: user.plan === "pro" ? null : summariesRemainingForFree(count),
    messagesHash,
  };
}

function summaryRowToInsight(
  threadId: string,
  row: typeof threadSummaries.$inferSelect,
): ThreadInsight {
  return {
    threadId,
    tldr: row.tldr,
    actionItems: row.actionItems,
    owners: row.owners,
    deadlines: row.deadlines,
    contradictions: row.contradictions,
    unresolvedQuestions: row.unresolvedQuestions,
    replyDrafts: row.replyDrafts,
    historicalContext: row.historicalContext,
  };
}

export async function getHistory(userId: string, limit = 20): Promise<HistoryEntry[]> {
  const rows = await db
    .select({
      id: threadSummaries.id,
      threadId: emailThreads.externalThreadId,
      subject: emailThreads.subject,
      tldr: threadSummaries.tldr,
      provider: emailThreads.provider,
      createdAt: threadSummaries.createdAt,
    })
    .from(threadSummaries)
    .innerJoin(emailThreads, eq(threadSummaries.threadId, emailThreads.id))
    .where(eq(emailThreads.userId, userId))
    .orderBy(desc(threadSummaries.createdAt))
    .limit(limit);

  return rows.map((r) => ({
    id: r.id,
    threadId: r.threadId,
    subject: r.subject,
    tldr: r.tldr,
    provider: r.provider,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function deleteUserData(userId: string): Promise<void> {
  await db.delete(users).where(eq(users.id, userId));
}

export async function deleteUserByClerkId(clerkId: string): Promise<void> {
  await db.delete(users).where(eq(users.clerkId, clerkId));
}

export async function updateUserPlan(
  clerkId: string,
  plan: "free" | "pro",
  customerId?: string,
  subscriptionId?: string,
): Promise<void> {
  await db
    .update(users)
    .set({
      plan,
      lemonSqueezyCustomerId: customerId,
      lemonSqueezySubscriptionId: subscriptionId,
      updatedAt: new Date(),
    })
    .where(eq(users.clerkId, clerkId));
}

export async function cleanupOldSummaries(days = 30): Promise<number> {
  const threshold = new Date();
  threshold.setDate(threshold.getDate() - days);

  const oldSummaries = await db
    .select({ id: threadSummaries.id })
    .from(threadSummaries)
    .innerJoin(emailThreads, eq(threadSummaries.threadId, emailThreads.id))
    .innerJoin(users, eq(emailThreads.userId, users.id))
    .where(and(eq(users.plan, "free"), lte(threadSummaries.createdAt, threshold)));

  if (oldSummaries.length === 0) return 0;

  const ids = oldSummaries.map((s) => s.id);
  await db.delete(threadSummaries).where(inArray(threadSummaries.id, ids));

  return ids.length;
}

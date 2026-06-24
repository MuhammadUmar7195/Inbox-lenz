import {
  type HistoryEntry,
  type ProcessThreadRequest,
  type ProcessThreadResponse,
  type ThreadInsight,
  type UserProfile,
  FREE_WEEKLY_SUMMARY_LIMIT,
} from "@inbox-lenz/shared";
import { and, desc, eq, inArray, lte } from "drizzle-orm";
import { db } from "../db/index.js";
import { emailThreads, threadSummaries, users } from "../db/schema.js";
import { cacheGet, cacheSet } from "./cache.js";
import { hashMessages } from "./email-parser.js";
import {
  ensureCurrentUsagePeriod,
  getSummariesThisWeek,
  reserveSummarySlot,
  summariesRemainingForFree,
} from "./usage.js";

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

export async function getUserProfile(
  user: typeof users.$inferSelect,
): Promise<UserProfile> {
  const count = await getSummariesThisWeek(user.id, user.plan);
  return {
    id: user.id,
    email: user.email,
    plan: user.plan,
    summariesThisWeek: count,
    summariesLimit: user.plan === "pro" ? -1 : FREE_WEEKLY_SUMMARY_LIMIT,
  };
}

export async function ensureThreadRecord(
  userId: string,
  externalThreadId: string,
  subject: string,
  provider: "gmail" | "outlook",
  messageCount: number,
): Promise<typeof emailThreads.$inferSelect> {
  const [existing] = await db
    .select()
    .from(emailThreads)
    .where(
      and(
        eq(emailThreads.userId, userId),
        eq(emailThreads.externalThreadId, externalThreadId),
        eq(emailThreads.provider, provider),
      ),
    )
    .limit(1);

  if (existing) {
    await db
      .update(emailThreads)
      .set({ subject, messageCount, updatedAt: new Date() })
      .where(eq(emailThreads.id, existing.id));
    return existing;
  }

  const [created] = await db
    .insert(emailThreads)
    .values({
      userId,
      externalThreadId,
      subject,
      provider,
      messageCount,
    })
    .returning();

  return created;
}

export async function updateThreadWithInsight(
  userId: string,
  externalThreadId: string,
  insight: ThreadInsight,
  messagesHash: string,
): Promise<void> {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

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

  if (!thread) {
    throw new Error("THREAD_NOT_FOUND");
  }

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

  const cacheKey = `insight:${userId}:${thread.provider}:${externalThreadId}:${messagesHash}`;
  await cacheSet(cacheKey, insight);
}

export async function processThread(
  user: typeof users.$inferSelect,
  body: ProcessThreadRequest,
): Promise<ProcessThreadResponse & { messagesHash: string }> {
  const messagesHash = hashMessages(body.messages);
  const cacheKey = `insight:${user.id}:${body.provider}:${body.threadId}:${messagesHash}`;

  const cachedInsight = await cacheGet<ThreadInsight>(cacheKey);
  if (cachedInsight) {
    const count = await getSummariesThisWeek(user.id, user.plan);
    return {
      insight: cachedInsight,
      cached: true,
      summariesRemaining: user.plan === "pro" ? null : summariesRemainingForFree(count),
      messagesHash,
    };
  }

  if (user.plan === "free") {
    await ensureCurrentUsagePeriod(user.id, user.plan);
  }

  await ensureThreadRecord(
    user.id,
    body.threadId,
    body.subject,
    body.provider,
    body.messages.length,
  );

  const [dbThread] = await db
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

  if (!dbThread) {
    throw new Error("THREAD_PREP_FAILED");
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
    const count = await getSummariesThisWeek(user.id, user.plan);
    return {
      insight,
      cached: true,
      summariesRemaining: user.plan === "pro" ? null : summariesRemainingForFree(count),
      messagesHash,
    };
  }

  const usedAfterReserve = await reserveSummarySlot(user.id, user.plan);

  return {
    insight: null,
    cached: false,
    summariesRemaining:
      user.plan === "pro" ? null : summariesRemainingForFree(usedAfterReserve),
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

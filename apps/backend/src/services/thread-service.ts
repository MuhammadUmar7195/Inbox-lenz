import { and, desc, eq, sql } from "drizzle-orm";
import {
  FREE_DAILY_SUMMARY_LIMIT,
  type EmailMessage,
  type HistoryEntry,
  type ProcessThreadRequest,
  type ProcessThreadResponse,
  type ThreadInsight,
  type UserProfile,
} from "@inbox-lenz/shared";
import { db } from "../db/index.js";
import {
  emailThreads,
  threadSummaries,
  usageDaily,
  users,
} from "../db/schema.js";
import { generateThreadInsight } from "./ai.js";
import { cacheGet, cacheSet } from "./cache.js";
import { hashMessages } from "./email-parser.js";

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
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

  const [created] = await db
    .insert(users)
    .values({ clerkId, email })
    .returning();
  return created;
}

async function getSummariesToday(userId: string): Promise<number> {
  const date = todayUtc();
  const [row] = await db
    .select()
    .from(usageDaily)
    .where(and(eq(usageDaily.userId, userId), eq(usageDaily.date, date)))
    .limit(1);
  return row?.summaryCount ?? 0;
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

export async function getUserProfile(
  user: typeof users.$inferSelect,
): Promise<UserProfile> {
  const count = await getSummariesToday(user.id);
  const limit = user.plan === "pro" ? Infinity : FREE_DAILY_SUMMARY_LIMIT;
  return {
    id: user.id,
    email: user.email,
    plan: user.plan,
    summariesToday: count,
    summariesLimit: user.plan === "pro" ? -1 : FREE_DAILY_SUMMARY_LIMIT,
  };
}

export async function processThread(
  user: typeof users.$inferSelect,
  body: ProcessThreadRequest,
): Promise<ProcessThreadResponse> {
  const messagesHash = hashMessages(body.messages);
  const cacheKey = `insight:${user.id}:${body.provider}:${body.threadId}:${messagesHash}`;

  const cachedInsight = await cacheGet<ThreadInsight>(cacheKey);
  if (cachedInsight) {
    const count = await getSummariesToday(user.id);
    return {
      insight: cachedInsight,
      cached: true,
      summariesRemaining:
        user.plan === "pro"
          ? null
          : Math.max(0, FREE_DAILY_SUMMARY_LIMIT - count),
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
    const count = await getSummariesToday(user.id);
    return {
      insight,
      cached: true,
      summariesRemaining:
        user.plan === "pro"
          ? null
          : Math.max(0, FREE_DAILY_SUMMARY_LIMIT - count),
    };
  }

  if (user.plan === "free") {
    const used = await getSummariesToday(user.id);
    if (used >= FREE_DAILY_SUMMARY_LIMIT) {
      throw new Error("DAILY_LIMIT_REACHED");
    }
  }

  const insight = await generateThreadInsight(
    body.threadId,
    body.subject,
    body.messages,
  );

  await db.insert(threadSummaries).values({
    threadId: dbThread.id,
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
    await incrementUsage(user.id);
  }

  await cacheSet(cacheKey, insight);

  const count = await getSummariesToday(user.id);
  return {
    insight,
    cached: false,
    summariesRemaining:
      user.plan === "pro"
        ? null
        : Math.max(0, FREE_DAILY_SUMMARY_LIMIT - count),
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

export async function getHistory(
  userId: string,
  limit = 20,
): Promise<HistoryEntry[]> {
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

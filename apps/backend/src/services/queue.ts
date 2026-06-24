import { and, eq, isNull, lt, or, sql } from "drizzle-orm";
import { config } from "../config.js";
import { db } from "../db/index.js";
import { summaryJobs, users, type SummaryJobPayload } from "../db/schema.js";
import { generateThreadInsight } from "./ai.js";
import { hashMessages } from "./email-parser.js";
import { ensureThreadRecord, updateThreadWithInsight } from "./thread-service.js";
import { releaseSummarySlot } from "./usage.js";

type JobState =
  | "active"
  | "completed"
  | "failed"
  | "waiting"
  | "delayed"
  | "pending"
  | "processing";

const MAX_CONCURRENT = config.queueConcurrency;
let activeWorkers = 0;
let workerTimer: ReturnType<typeof setInterval> | null = null;

function mapDbStatus(status: string): JobState {
  switch (status) {
    case "pending":
      return "waiting";
    case "processing":
      return "active";
    case "completed":
      return "completed";
    case "failed":
      return "failed";
    default:
      return "waiting";
  }
}

async function getUserPlan(userId: string): Promise<"free" | "pro"> {
  const [user] = await db
    .select({ plan: users.plan })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user?.plan ?? "free";
}

async function recoverStaleJobs(): Promise<number> {
  const staleBefore = new Date(Date.now() - config.queueStaleJobMs);

  const recovered = await db
    .update(summaryJobs)
    .set({ status: "pending", startedAt: null })
    .where(
      and(
        eq(summaryJobs.status, "processing"),
        or(
          lt(summaryJobs.startedAt, staleBefore),
          and(isNull(summaryJobs.startedAt), lt(summaryJobs.createdAt, staleBefore)),
        ),
      ),
    )
    .returning({ id: summaryJobs.id });

  if (recovered.length > 0) {
    console.warn(`[PgQueue] Recovered ${recovered.length} stale processing job(s)`);
  }

  return recovered.length;
}

async function executeJob(
  jobId: string,
  userId: string,
  payload: SummaryJobPayload,
): Promise<void> {
  const { threadId, subject, messages, messagesHash } = payload;
  const hash = messagesHash || hashMessages(messages);
  const plan = await getUserPlan(userId);

  try {
    await ensureThreadRecord(
      userId,
      threadId,
      subject,
      payload.provider,
      messages.length,
    );

    const insight = await generateThreadInsight(threadId, subject, messages);
    await updateThreadWithInsight(userId, threadId, insight, hash);

    await db
      .update(summaryJobs)
      .set({ status: "completed", completedAt: new Date() })
      .where(eq(summaryJobs.id, jobId));

    console.log(`[PgQueue] Completed summary job ${jobId} for thread ${threadId}`);
  } catch (error) {
    console.error(`[PgQueue] Failed job ${jobId} for thread ${threadId}:`, error);

    const [job] = await db
      .select()
      .from(summaryJobs)
      .where(eq(summaryJobs.id, jobId))
      .limit(1);

    const canRetry = job && job.attempts < job.maxAttempts;

    await db
      .update(summaryJobs)
      .set({
        status: canRetry ? "pending" : "failed",
        failedReason:
          "Our AI service encountered an issue while reading this thread. Please try again in a moment.",
        startedAt: null,
        completedAt: canRetry ? null : new Date(),
      })
      .where(eq(summaryJobs.id, jobId));

    if (!canRetry) {
      await releaseSummarySlot(userId, plan);
      throw error;
    }
  }
}

async function claimNextJob(): Promise<{
  id: string;
  userId: string;
  payload: SummaryJobPayload;
} | null> {
  return db.transaction(async (tx) => {
    const result = await tx.execute<{
      id: string;
      user_id: string;
      payload: SummaryJobPayload;
    }>(sql`
      SELECT id, user_id, payload
      FROM summary_jobs
      WHERE status = 'pending' AND attempts < max_attempts
      ORDER BY created_at ASC
      LIMIT 1
      FOR UPDATE SKIP LOCKED
    `);

    const row = result[0];
    if (!row) return null;

    await tx
      .update(summaryJobs)
      .set({
        status: "processing",
        attempts: sql`${summaryJobs.attempts} + 1`,
        startedAt: new Date(),
      })
      .where(eq(summaryJobs.id, row.id));

    return {
      id: row.id,
      userId: row.user_id,
      payload: row.payload,
    };
  });
}

async function processOneJob(): Promise<boolean> {
  const job = await claimNextJob();
  if (!job) return false;

  activeWorkers++;
  try {
    await executeJob(job.id, job.userId, job.payload);
  } catch {
    // Status already updated in executeJob
  } finally {
    activeWorkers--;
  }

  return true;
}

async function pollQueue(): Promise<void> {
  await recoverStaleJobs();

  while (activeWorkers < MAX_CONCURRENT) {
    const hadJob = await processOneJob();
    if (!hadJob) break;
  }
}

export function startSummaryWorker(): void {
  if (workerTimer) return;

  console.log(
    `[PgQueue] Worker started (concurrency=${MAX_CONCURRENT}, poll=${config.queuePollIntervalMs}ms)`,
  );

  void pollQueue();
  workerTimer = setInterval(() => {
    void pollQueue();
  }, config.queuePollIntervalMs);
}

export function stopSummaryWorker(): void {
  if (workerTimer) {
    clearInterval(workerTimer);
    workerTimer = null;
  }
}

export const summaryQueue = {
  async add(
    _name: string,
    data: {
      userId: string;
      threadId: string;
      subject: string;
      provider: "gmail" | "outlook";
      messages: SummaryJobPayload["messages"];
      messagesHash: string;
    },
  ): Promise<{ id: string }> {
    const payload: SummaryJobPayload = {
      threadId: data.threadId,
      subject: data.subject,
      provider: data.provider,
      messages: data.messages,
      messagesHash: data.messagesHash,
    };

    const [job] = await db
      .insert(summaryJobs)
      .values({
        userId: data.userId,
        payload,
      })
      .returning({ id: summaryJobs.id });

    void pollQueue();

    return { id: job.id };
  },

  async getJob(jobId: string, userId?: string) {
    const conditions = [eq(summaryJobs.id, jobId)];
    if (userId) {
      conditions.push(eq(summaryJobs.userId, userId));
    }

    const [job] = await db
      .select()
      .from(summaryJobs)
      .where(and(...conditions))
      .limit(1);

    if (!job) return null;

    let latestFailedReason = job.failedReason;

    return {
      id: job.id,
      async getState(): Promise<JobState> {
        const [fresh] = await db
          .select({ status: summaryJobs.status, failedReason: summaryJobs.failedReason })
          .from(summaryJobs)
          .where(eq(summaryJobs.id, jobId))
          .limit(1);
        if (fresh?.failedReason) latestFailedReason = fresh.failedReason;
        return mapDbStatus(fresh?.status ?? job.status);
      },
      get failedReason() {
        return latestFailedReason ?? undefined;
      },
    };
  },
};

export async function purgeOldJobs(days = 7): Promise<number> {
  const threshold = new Date();
  threshold.setDate(threshold.getDate() - days);

  const deleted = await db
    .delete(summaryJobs)
    .where(
      and(eq(summaryJobs.status, "completed"), lt(summaryJobs.completedAt, threshold)),
    )
    .returning({ id: summaryJobs.id });

  return deleted.length;
}

export const summaryWorker = {
  on: (_event: string, _callback: unknown) => {},
};

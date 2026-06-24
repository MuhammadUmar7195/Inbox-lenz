import { FREE_WEEKLY_SUMMARY_LIMIT } from "@inbox-lenz/shared";
import { and, eq, lt, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { db } from "../db/index.js";
import type * as schema from "../db/schema.js";
import { emailThreads, usagePeriods } from "../db/schema.js";

type Db = PostgresJsDatabase<typeof schema>;

export function currentWeekStartUtc(): string {
  const now = new Date();
  const day = now.getUTCDay();
  const daysFromMonday = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setUTCDate(now.getUTCDate() - daysFromMonday);
  return monday.toISOString().slice(0, 10);
}

export function summariesRemainingForFree(used: number): number {
  return Math.max(0, FREE_WEEKLY_SUMMARY_LIMIT - used);
}

async function ensureCurrentUsagePeriodTx(
  tx: Db,
  userId: string,
): Promise<typeof usagePeriods.$inferSelect> {
  const weekStart = currentWeekStartUtc();

  const [existing] = await tx
    .select()
    .from(usagePeriods)
    .where(and(eq(usagePeriods.userId, userId), eq(usagePeriods.weekStart, weekStart)))
    .limit(1);

  if (existing) return existing;

  await tx.delete(emailThreads).where(eq(emailThreads.userId, userId));
  await tx
    .delete(usagePeriods)
    .where(and(eq(usagePeriods.userId, userId), lt(usagePeriods.weekStart, weekStart)));

  const [created] = await tx
    .insert(usagePeriods)
    .values({ userId, weekStart, summaryCount: 0 })
    .onConflictDoNothing({ target: [usagePeriods.userId, usagePeriods.weekStart] })
    .returning();

  if (created) return created;

  const [raced] = await tx
    .select()
    .from(usagePeriods)
    .where(and(eq(usagePeriods.userId, userId), eq(usagePeriods.weekStart, weekStart)))
    .limit(1);

  if (!raced) {
    throw new Error("USAGE_PERIOD_INIT_FAILED");
  }

  return raced;
}

/**
 * Ensures a usage row exists for the current week.
 * Free-tier users get email history wiped at week rollover so they start fresh with 15 summaries.
 */
export async function ensureCurrentUsagePeriod(
  userId: string,
  plan: "free" | "pro",
): Promise<typeof usagePeriods.$inferSelect | null> {
  if (plan === "pro") return null;
  return db.transaction((tx) => ensureCurrentUsagePeriodTx(tx, userId));
}

export async function getSummariesThisWeek(
  userId: string,
  plan: "free" | "pro",
): Promise<number> {
  if (plan === "pro") return 0;

  const period = await ensureCurrentUsagePeriod(userId, plan);
  return period?.summaryCount ?? 0;
}

/** Atomically reserves one summary slot for free users. Pro users always succeed. */
export async function reserveSummarySlot(
  userId: string,
  plan: "free" | "pro",
): Promise<number> {
  if (plan === "pro") return 0;

  const weekStart = currentWeekStartUtc();

  return db.transaction(async (tx) => {
    await ensureCurrentUsagePeriodTx(tx, userId);

    const [period] = await tx
      .select()
      .from(usagePeriods)
      .where(and(eq(usagePeriods.userId, userId), eq(usagePeriods.weekStart, weekStart)))
      .for("update")
      .limit(1);

    if (!period || period.summaryCount >= FREE_WEEKLY_SUMMARY_LIMIT) {
      throw new Error("WEEKLY_LIMIT_REACHED");
    }

    const [updated] = await tx
      .update(usagePeriods)
      .set({
        summaryCount: sql`${usagePeriods.summaryCount} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(usagePeriods.id, period.id))
      .returning();

    return updated.summaryCount;
  });
}

/** Refund one reserved slot when a job permanently fails or cannot be queued. */
export async function releaseSummarySlot(
  userId: string,
  plan: "free" | "pro",
): Promise<void> {
  if (plan === "pro") return;

  const weekStart = currentWeekStartUtc();

  await db.transaction(async (tx) => {
    const [period] = await tx
      .select()
      .from(usagePeriods)
      .where(and(eq(usagePeriods.userId, userId), eq(usagePeriods.weekStart, weekStart)))
      .for("update")
      .limit(1);

    if (!period || period.summaryCount <= 0) return;

    await tx
      .update(usagePeriods)
      .set({
        summaryCount: sql`GREATEST(0, ${usagePeriods.summaryCount} - 1)`,
        updatedAt: new Date(),
      })
      .where(eq(usagePeriods.id, period.id));
  });
}

export async function purgeStaleUsagePeriods(keepWeeks = 8): Promise<number> {
  const cutoff = new Date();
  cutoff.setUTCDate(cutoff.getUTCDate() - keepWeeks * 7);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const deleted = await db
    .delete(usagePeriods)
    .where(lt(usagePeriods.weekStart, cutoffStr))
    .returning({ id: usagePeriods.id });

  return deleted.length;
}

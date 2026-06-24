import type { ActionItem, Contradiction, ReplyDraft } from "@inbox-lenz/shared";
import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const planEnum = pgEnum("plan", ["free", "pro"]);
export const providerEnum = pgEnum("provider", ["gmail", "outlook"]);
export const jobStatusEnum = pgEnum("job_status", [
  "pending",
  "processing",
  "completed",
  "failed",
]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkId: text("clerk_id").notNull().unique(),
  email: text("email").notNull().unique(),
  plan: planEnum("plan").notNull().default("free"),
  lemonSqueezyCustomerId: text("ls_customer_id"),
  lemonSqueezySubscriptionId: text("ls_subscription_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const emailThreads = pgTable(
  "email_threads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    externalThreadId: text("external_thread_id").notNull(),
    subject: text("subject").notNull(),
    provider: providerEnum("provider").notNull(),
    messageCount: integer("message_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("email_threads_user_external_idx").on(
      t.userId,
      t.externalThreadId,
      t.provider,
    ),
    index("email_threads_user_id_idx").on(t.userId),
  ],
);

export const threadSummaries = pgTable(
  "thread_summaries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    threadId: uuid("thread_id")
      .notNull()
      .references(() => emailThreads.id, { onDelete: "cascade" }),
    tldr: text("tldr").notNull(),
    owners: jsonb("owners").$type<string[]>().notNull().default([]),
    deadlines: jsonb("deadlines").$type<string[]>().notNull().default([]),
    actionItems: jsonb("action_items").$type<ActionItem[]>().notNull().default([]),
    contradictions: jsonb("contradictions")
      .$type<Contradiction[]>()
      .notNull()
      .default([]),
    unresolvedQuestions: jsonb("unresolved_questions")
      .$type<string[]>()
      .notNull()
      .default([]),
    replyDrafts: jsonb("reply_drafts").$type<ReplyDraft[]>().notNull().default([]),
    historicalContext: text("historical_context"),
    rawMessagesHash: text("raw_messages_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("thread_summaries_thread_id_idx").on(t.threadId)],
);

// One row per user per ISO week (Monday UTC). Replaces daily aggregation.
export const usagePeriods = pgTable(
  "usage_periods",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    weekStart: date("week_start").notNull(),
    summaryCount: integer("summary_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("usage_periods_user_week_idx").on(t.userId, t.weekStart),
    index("usage_periods_week_start_idx").on(t.weekStart),
    check("usage_periods_count_nonneg", sql`${t.summaryCount} >= 0`),
  ],
);

export type SummaryJobPayload = {
  threadId: string;
  subject: string;
  provider: "gmail" | "outlook";
  messages: Array<{
    id: string;
    from: string;
    to: string[];
    subject: string;
    body: string;
    date: string;
    isFromUser?: boolean;
  }>;
  messagesHash: string;
};

// Durable job queue backed by PostgreSQL (survives restarts, scales horizontally).
export const summaryJobs = pgTable(
  "summary_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: jobStatusEnum("status").notNull().default("pending"),
    payload: jsonb("payload").$type<SummaryJobPayload>().notNull(),
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(3),
    failedReason: text("failed_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [
    index("summary_jobs_status_created_idx").on(t.status, t.createdAt),
    index("summary_jobs_user_id_idx").on(t.userId),
    check("summary_jobs_attempts_nonneg", sql`${t.attempts} >= 0`),
  ],
);

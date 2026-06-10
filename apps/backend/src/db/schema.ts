import type { ActionItem, Contradiction, ReplyDraft } from "@inbox-lenz/shared";
import {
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

export const usageDaily = pgTable(
  "usage_daily",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    summaryCount: integer("summary_count").notNull().default(0),
  },
  (t) => [uniqueIndex("usage_daily_user_date_idx").on(t.userId, t.date)],
);

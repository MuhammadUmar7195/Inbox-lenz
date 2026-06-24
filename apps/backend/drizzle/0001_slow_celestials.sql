CREATE TYPE "public"."job_status" AS ENUM('pending', 'processing', 'completed', 'failed');--> statement-breakpoint
CREATE TABLE "summary_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"status" "job_status" DEFAULT 'pending' NOT NULL,
	"payload" jsonb NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer DEFAULT 3 NOT NULL,
	"failed_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	CONSTRAINT "summary_jobs_attempts_nonneg" CHECK ("summary_jobs"."attempts" >= 0)
);
--> statement-breakpoint
ALTER TABLE "usage_daily" RENAME TO "usage_periods";--> statement-breakpoint
ALTER TABLE "usage_periods" DROP CONSTRAINT "usage_daily_user_id_users_id_fk";
--> statement-breakpoint
DROP INDEX "usage_daily_user_date_idx";--> statement-breakpoint
ALTER TABLE "usage_periods" ADD COLUMN "week_start" date NOT NULL;--> statement-breakpoint
ALTER TABLE "usage_periods" ADD COLUMN "created_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "usage_periods" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "summary_jobs" ADD CONSTRAINT "summary_jobs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "summary_jobs_status_created_idx" ON "summary_jobs" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "summary_jobs_user_id_idx" ON "summary_jobs" USING btree ("user_id");--> statement-breakpoint
ALTER TABLE "usage_periods" ADD CONSTRAINT "usage_periods_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "email_threads_user_id_idx" ON "email_threads" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "usage_periods_user_week_idx" ON "usage_periods" USING btree ("user_id","week_start");--> statement-breakpoint
CREATE INDEX "usage_periods_week_start_idx" ON "usage_periods" USING btree ("week_start");--> statement-breakpoint
ALTER TABLE "usage_periods" DROP COLUMN "date";--> statement-breakpoint
ALTER TABLE "usage_periods" ADD CONSTRAINT "usage_periods_count_nonneg" CHECK ("usage_periods"."summary_count" >= 0);
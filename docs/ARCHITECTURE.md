# Inbox Lenz Architecture

## System overview

```
Chrome Extension (UI)
  → Content Script (Gmail / Outlook parsers)
  → Background Service Worker
  → Backend API (Express + Clerk auth)
      → Thread service (hashing, dedup, usage limits)
      → PostgreSQL job queue worker (summary_jobs)
      → AI layer (Groq / OpenAI-compatible)
      → PostgreSQL (Drizzle ORM) — source of truth
      → Redis (optional response cache; in-memory fallback)
```

## User flow

Install → Sign in (Clerk) → Open email thread → Extension parses messages → `POST /api/threads/process` → Backend returns cached insight or enqueues a job → Worker runs AI → Extension polls `GET /api/threads/status/:jobId` → Re-fetches insight → User reviews reply drafts.

## Data model

Normalized around `users` with cascade deletes on all child tables.

| Table              | Purpose                                                            |
| ------------------ | ------------------------------------------------------------------ |
| `users`            | Clerk identity, plan (`free` / `pro`), Lemon Squeezy billing IDs   |
| `email_threads`    | One row per external thread ID per provider per user               |
| `thread_summaries` | AI output (TLDR, actions, contradictions, reply drafts)            |
| `usage_periods`    | One row per user per ISO week (Monday UTC); replaces `usage_daily` |
| `summary_jobs`     | Durable PostgreSQL-backed job queue for async AI processing        |

### Relationships

```
users (1) ──→ (N) email_threads ──→ (N) thread_summaries
users (1) ──→ (N) usage_periods
users (1) ──→ (N) summary_jobs
```

Foreign keys use `ON DELETE CASCADE` so deleting a user removes all related data.

## Plans and usage limits

| Plan     | Weekly summaries                | Email history          |
| -------- | ------------------------------- | ---------------------- |
| **Free** | 15 per week (resets Monday UTC) | Wiped at week rollover |
| **Pro**  | Unlimited                       | Retained               |

### Weekly reset (free tier)

On the first request of a new ISO week, `ensureCurrentUsagePeriod()`:

1. Deletes all `email_threads` for the user (cascades to `thread_summaries`)
2. Deletes prior `usage_periods` rows
3. Inserts a fresh period row with `summary_count = 0`

### Usage reservation

Slots are reserved atomically with `SELECT … FOR UPDATE` before a job is enqueued. Slots are refunded if:

- The job fails permanently (after max retries)
- Enqueue fails after reservation

Pro users skip usage tracking entirely.

## Job queue

The in-memory queue was replaced with a **PostgreSQL-backed worker** (`summary_jobs` table).

### Why PostgreSQL instead of Redis/Bull?

- No extra service cost on Render free tier
- Jobs survive deploys and restarts
- `FOR UPDATE SKIP LOCKED` enables safe horizontal scaling when you add instances

### Worker behavior

- Polls `summary_jobs` where `status = 'pending'`
- Claims jobs with `FOR UPDATE SKIP LOCKED` (no double-processing across instances)
- Configurable concurrency via `QUEUE_CONCURRENCY` (default `1` for 0.1 CPU / 512 MB)
- Retries up to 3 times; permanently failed jobs refund the usage slot
- Stale `processing` jobs (older than `QUEUE_STALE_JOB_MS`, default 10 min) are reset to `pending`

### Job lifecycle

```
pending → processing → completed
                    ↘ failed (after max attempts, slot refunded)
```

## Caching

Insight responses are cached by `userId + provider + threadId + messagesHash`.

- **Production with Redis:** set `REDIS_URL` for a shared cache across instances
- **Free tier / no Redis:** falls back to in-process memory cache (fine for single instance)

## Security

- All API routes require Clerk JWT except `/health`
- Job status endpoint verifies the job belongs to the authenticated user
- Rate limiting: global (100/15 min) + process endpoint (60/min)
- Check constraints: `summary_count >= 0`, `attempts >= 0`
- CORS locked down in production (extension + Gmail/Outlook origins allowed)
- Helmet security headers enabled

## Data retention and cleanup

Run `pnpm cleanup` on a schedule (e.g. Render cron):

| Target              | Retention |
| ------------------- | --------- |
| Free-tier summaries | 30 days   |
| Completed jobs      | 7 days    |
| Old usage periods   | 8 weeks   |

## Deployment (Render free tier)

```env
DATABASE_URL=postgresql://...
QUEUE_CONCURRENCY=1
QUEUE_POLL_INTERVAL_MS=2000
QUEUE_STALE_JOB_MS=600000
# REDIS_URL=          ← omit on free tier
```

After deploy:

```bash
pnpm db:migrate
```

When scaling up, increase `QUEUE_CONCURRENCY` and optionally add `REDIS_URL`.

## Key source files

| File                                          | Responsibility                    |
| --------------------------------------------- | --------------------------------- |
| `apps/backend/src/db/schema.ts`               | Drizzle table definitions         |
| `apps/backend/src/services/usage.ts`          | Weekly limits, reservation, reset |
| `apps/backend/src/services/queue.ts`          | PostgreSQL job worker             |
| `apps/backend/src/services/thread-service.ts` | Thread CRUD, process flow         |
| `apps/backend/src/services/cache.ts`          | Redis / in-memory cache           |
| `apps/backend/src/routes/api.ts`              | REST endpoints                    |
| `apps/backend/src/scripts/cleanup.ts`         | Retention cleanup                 |

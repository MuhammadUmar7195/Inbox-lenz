# Inbox Lenz Architecture

```
Chrome Extension (UI)
  → Content Script (Gmail / Outlook parsers)
  → Background Service Worker
  → Backend API (Express)
      → Email Processing (chunking, hashing, duplicate detection)
      → AI Layer (OpenAI)
      → PostgreSQL (Drizzle)
      → Redis (response cache)
```

## User flow

Install → Login (Clerk / dev bypass) → Open email → Extension parses thread → Backend processes → AI returns structured insight → User copies/sends reply.

## Data model

- `users` — Clerk identity, plan (free/pro)
- `email_threads` — external thread ID per provider
- `thread_summaries` — TLDR, actions, contradictions, reply drafts
- `usage_daily` — per-day usage rows aggregated for weekly free-tier limits

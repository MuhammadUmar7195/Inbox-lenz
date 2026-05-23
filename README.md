# Inbox Lenz

Turn overloaded email inboxes into actionable knowledge. Chrome extension for **Gmail** and **Outlook** with a **Node.js + Express** backend, **PostgreSQL** via **Drizzle ORM**, and **OpenAI** summarization.

Based on `InboxLenz_PRD_Architecture_v1.pdf`.

## Features (MVP)

- Email thread parser (Gmail + Outlook content scripts)
- AI summarization (Thread TLDR)
- Action extraction (owners, deadlines, status)
- Contradiction & unresolved-question detection
- Smart reply drafts
- Local context cache (Chrome storage + Redis + DB)
- History panel in popup
- Free tier: 20 summaries/day

## Monorepo layout

```
inbox-lenz/
├── apps/
│   ├── extension/     # Plasmo — React + TypeScript + Tailwind (entries in src/)
│   └── backend/       # Express + Drizzle + PostgreSQL
├── packages/
│   └── shared/        # Shared TypeScript types
├── infra/
│   └── docker-compose.yml
└── docs/
```

## Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io/) 9+
- Docker (PostgreSQL + Redis)

## Quick start

### 1. Infrastructure

```bash
cd infra && docker compose up -d
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Backend

```bash
cp apps/backend/.env.example apps/backend/.env
# Set OPENAI_API_KEY for real AI (optional — mock insights without it)
pnpm db:push
pnpm dev:backend
```

API runs at `http://localhost:3001`. With `DEV_BYPASS_AUTH=true` (default in `.env.example`), no Clerk token is required.

### 4. Chrome extension

```bash
pnpm dev:extension
```

Load unpacked extension from `apps/extension/build/chrome-mv3-dev` (dev) or `apps/extension/build/chrome-mv3-prod` (production build).

### 5. Use

1. Open Gmail or Outlook in Chrome.
2. Open an email thread.
3. Click **Inbox Lenz** floating button or use the extension popup → **Summarize open thread**.

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/me` | User profile & usage |
| POST | `/api/threads/process` | Parse + summarize thread |
| GET | `/api/history` | Past summaries |
| DELETE | `/api/me/data` | Delete user data (privacy) |

## Auth (production)

Set `CLERK_SECRET_KEY` and disable `DEV_BYPASS_AUTH`. Pass Clerk session JWT as `Authorization: Bearer <token>` from the extension popup.

## Tech stack

| Layer | Choice |
|-------|--------|
| Extension | Plasmo, React, TypeScript, Tailwind |
| Backend | Express 5, Node.js |
| Database | PostgreSQL + Drizzle ORM |
| Cache | Redis (optional) |
| AI | OpenAI GPT-4o-mini |

## Privacy

Minimum email content is sent to the backend for processing. Use `DELETE /api/me/data` for user-controlled deletion. Do not train models on private emails.

## License

Private / unlicensed — adjust as needed.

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
- Free tier: 15 summaries/week

## Monorepo layout

```
inbox-lenz/
├── apps/
│   ├── web/           # Next.js landing — Clerk auth, pricing, FAQs, support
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

### 1. Docker stack

```bash
cd infra && docker-compose up -d
```

This starts both PostgreSQL and Redis under the Compose project name `inbox-lenz`.

### 2. Install dependencies

```bash
pnpm install
```

### 3. Backend

```bash
cp apps/backend/.env.example apps/backend/.env
# Set GROQ_API_KEY for real AI (optional — mock insights without it)
pnpm db:push
pnpm dev:backend
```

API runs at `http://localhost:3001`. With `DEV_BYPASS_AUTH=true` (default in `.env.example`), no Clerk token is required.

### 4. Marketing website (auth & billing UI)

```bash
cp apps/web/.env.example apps/web/.env
# Set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY (same Clerk app as backend)
pnpm dev:web
```

Site runs at `http://localhost:3000` — sign up, pricing, FAQs, support, and **Connect extension** (hands Clerk JWT to the extension).

### 5. Chrome extension

```bash
cp apps/extension/.env.example apps/extension/.env
pnpm dev:extension
```

Load unpacked extension from `apps/extension/build/chrome-mv3-dev` (dev) or `apps/extension/build/chrome-mv3-prod` (production build).

### 6. Use

1. **Sign up** on the website and click **Connect extension** from the popup.
2. Open Gmail or Outlook in Chrome.
3. Open an email thread.
4. Click **Inbox Lenz** floating button or use the extension popup → **Summarize open thread**.
5. **Upgrade** via the popup → checkout on the website (dummy payment for now).

## API endpoints

| Method | Path                   | Description                |
| ------ | ---------------------- | -------------------------- |
| GET    | `/api/health`          | Health check               |
| GET    | `/api/me`              | User profile & usage       |
| POST   | `/api/threads/process` | Parse + summarize thread   |
| GET    | `/api/history`         | Past summaries             |
| DELETE | `/api/me/data`         | Delete user data (privacy) |

## Auth (production)

Set `CLERK_SECRET_KEY` on the backend and Clerk keys on `apps/web`. Disable `DEV_BYPASS_AUTH` on the backend. Users sign in on the website; **Connect extension** sends the Clerk session JWT to the extension, which calls the API with `Authorization: Bearer <token>`.

## Tech stack

| Layer     | Choice                              |
| --------- | ----------------------------------- |
| Website   | Next.js 15, Clerk, Tailwind         |
| Extension | Plasmo, React, TypeScript, Tailwind |
| Backend   | Express 5, Node.js                  |
| Database  | PostgreSQL + Drizzle ORM            |
| Cache     | Redis (optional)                    |
| AI        | Groq (Llama 3.3)                    |

## Privacy

Minimum email content is sent to the backend for processing. Use `DELETE /api/me/data` for user-controlled deletion. Do not train models on private emails.

## License

Private / unlicensed — adjust as needed.

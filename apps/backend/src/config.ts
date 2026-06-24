import "dotenv/config";

export const config = {
  port: Number(process.env.PORT ?? 3001),
  databaseUrl:
    process.env.DATABASE_URL ??
    "postgresql://inboxlenz:inboxlenz@localhost:7891/inboxlenz",
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  clerkSecretKey: process.env.CLERK_SECRET_KEY ?? "",
  clerkPublishableKey: process.env.CLERK_PUBLISHABLE_KEY ?? "",
  clerkWebhookSecret: process.env.CLERK_WEBHOOK_SECRET ?? "",
  lemonSqueezyApiKey: process.env.LEMON_SQUEEZY_API_KEY ?? "",
  lemonSqueezyStoreId: process.env.LEMON_SQUEEZY_STORE_ID ?? "",
  lemonSqueezyWebhookSecret: process.env.LEMON_SQUEEZY_WEBHOOK_SECRET ?? "",
  lemonSqueezyTestMode: process.env.LEMON_SQUEEZY_TEST_MODE === "true",
  corsOrigin: process.env.CORS_ORIGIN ?? "*",
  webUrl: process.env.WEB_URL ?? "http://localhost:3000",
  groqApiKey: process.env.GROQ_API_KEY ?? "",
  groqModel: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
  queueConcurrency: Number(process.env.QUEUE_CONCURRENCY ?? 1),
  queuePollIntervalMs: Number(process.env.QUEUE_POLL_INTERVAL_MS ?? 2000),
  queueStaleJobMs: Number(process.env.QUEUE_STALE_JOB_MS ?? 10 * 60 * 1000),
};

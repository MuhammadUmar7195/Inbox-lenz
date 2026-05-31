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
  corsOrigin: process.env.CORS_ORIGIN ?? "*",
  groqApiKey: process.env.GROQ_API_KEY ?? "",
  groqModel: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
  devBypassAuth: process.env.DEV_BYPASS_AUTH === "true",
  devUserId: process.env.DEV_USER_ID ?? "dev-user-001",
  devUserEmail: process.env.DEV_USER_EMAIL ?? "dev@inboxlenz.local",
};

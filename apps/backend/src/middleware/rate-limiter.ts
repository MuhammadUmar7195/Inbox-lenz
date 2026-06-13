import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { getRedis } from "../services/cache.js";

const redisClient = getRedis();

/**
 * Global rate limiter: Applies to all API endpoints.
 * 100 requests per 15 minutes.
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests",
    message: "Please slow down. You are being rate limited.",
  },
  store: redisClient
    ? new RedisStore({
        // @ts-expect-error - ioredis type mismatch in rate-limit-redis
        sendCommand: (...args: string[]) => redisClient.call(...args),
        prefix: "rl:global:",
      })
    : undefined,
});

/**
 * Process rate limiter: Stricter limit for the AI processing endpoint.
 * 20 requests per hour per user/IP.
 */
export const processLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX ?? 60),
  standardHeaders: true,
  legacyHeaders: false,
  validate: {
    keyGeneratorIpFallback: false,
  },
  message: {
    error: "Processing limit exceeded",
    message: "You have reached your hourly limit for thread summaries.",
  },
  store: redisClient
    ? new RedisStore({
        // @ts-expect-error - ioredis type mismatch in rate-limit-redis
        sendCommand: (...args: string[]) => redisClient.call(...args),
        prefix: "rl:process:",
      })
    : undefined,
  keyGenerator: (req) => {
    // If we have a user from auth middleware, use their ID, otherwise fall back to IP
    return (req as any).inboxUser?.id ?? req.ip ?? "anonymous";
  },
});

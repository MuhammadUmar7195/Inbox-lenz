import { rateLimit } from "express-rate-limit";

/**
 * Global rate limiter: Applies to all API endpoints.
 * 100 requests per 15 minutes.
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "development" ? 10000 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests",
    message: "Please slow down. You are being rate limited.",
  },
});

/**
 * Process rate limiter: Stricter limit for the AI processing endpoint.
 * 20 requests per hour per user/IP.
 */
export const processLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max:
    process.env.NODE_ENV === "development"
      ? 10000
      : Number(process.env.RATE_LIMIT_MAX ?? 60),
  standardHeaders: true,
  legacyHeaders: false,
  validate: {
    keyGeneratorIpFallback: false,
  },
  message: {
    error: "Processing limit exceeded",
    message: "You have reached your hourly limit for thread summaries.",
  },
  keyGenerator: (req) => {
    // If we have a user from auth middleware, use their ID, otherwise fall back to IP
    return (req as any).inboxUser?.id ?? req.ip ?? "anonymous";
  },
});

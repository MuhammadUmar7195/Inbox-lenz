import { createClient } from "redis";
import { config } from "../config.js";

const memoryCache = new Map<string, { value: string; expiry: number }>();

type RedisLike = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, options?: { EX: number }): Promise<unknown>;
  del(key: string): Promise<unknown>;
};

let redisClient: RedisLike | null = null;
let redisAttempted = false;

async function getRedisClient(): Promise<RedisLike | null> {
  if (redisClient) return redisClient;
  if (redisAttempted) return null;
  if (!process.env.REDIS_URL) return null;

  redisAttempted = true;
  try {
    const client = createClient({ url: config.redisUrl });
    client.on("error", (err) => console.warn("[Cache] Redis error:", err.message));
    await client.connect();
    redisClient = client as RedisLike;
    console.log("[Cache] Connected to Redis");
    return client;
  } catch {
    console.warn("[Cache] Redis unavailable, using in-memory fallback");
    return null;
  }
}

export function getRedis() {
  return redisClient;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const redis = await getRedisClient();
  if (redis) {
    const raw = await redis.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  const cached = memoryCache.get(key);
  if (cached) {
    if (Date.now() < cached.expiry) {
      try {
        return JSON.parse(cached.value) as T;
      } catch {
        return null;
      }
    }
    memoryCache.delete(key);
  }
  return null;
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds = 3600,
): Promise<void> {
  const serialized = JSON.stringify(value);
  const redis = await getRedisClient();
  if (redis) {
    await redis.set(key, serialized, { EX: ttlSeconds });
    return;
  }

  memoryCache.set(key, {
    value: serialized,
    expiry: Date.now() + ttlSeconds * 1000,
  });
}

export async function cacheDel(key: string): Promise<void> {
  const redis = await getRedisClient();
  if (redis) {
    await redis.del(key);
    return;
  }
  memoryCache.delete(key);
}

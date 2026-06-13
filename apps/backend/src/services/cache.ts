import { Redis } from "ioredis";
import { config } from "../config.js";

let redis: Redis | null = null;

export function getRedis(): Redis | null {
  if (redis) return redis;
  try {
    redis = new Redis(config.redisUrl, {
      maxRetriesPerRequest: 1,
      lazyConnect: true,
    });
    redis.on("error", (err) => {
      console.error("[Redis] Connection error:", err);
    });
    return redis;
  } catch {
    return null;
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const client = getRedis();
  if (!client) return null;
  try {
    if (client.status === "wait") {
      await client.connect().catch(() => {
        console.error("[Redis] Failed to connect");
      });
    }
    const raw = await client.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds = 3600,
): Promise<void> {
  const client = getRedis();
  if (!client) return;
  try {
    if (client.status === "wait") {
      await client.connect().catch(() => {
        console.error("[Redis] Failed to connect");
      });
    }
    await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch {
    /* ignore cache failures */
  }
}

export async function cacheDel(key: string): Promise<void> {
  const client = getRedis();
  if (!client) return;
  try {
    await client.del(key);
  } catch {
    /* ignore */
  }
}

const memoryCache = new Map<string, { value: string; expiry: number }>();

export function getRedis() {
  return null;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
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
  memoryCache.set(key, {
    value: JSON.stringify(value),
    expiry: Date.now() + ttlSeconds * 1000,
  });
}

export async function cacheDel(key: string): Promise<void> {
  memoryCache.delete(key);
}

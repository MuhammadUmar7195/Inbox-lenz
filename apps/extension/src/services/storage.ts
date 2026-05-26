import type { ThreadInsight } from "@inbox-lenz/shared";

declare const chrome: any;

const API_URL_KEY = "apiUrl";
const AUTH_TOKEN_KEY = "authToken";
const CACHE_PREFIX = "threadCache:";

const DEFAULT_API_URL =
  process.env.PLASMO_PUBLIC_API_URL ?? "http://localhost:3001";

export async function getApiUrl(): Promise<string> {
  const { [API_URL_KEY]: url } = await chrome.storage.sync.get(API_URL_KEY);
  return url ?? DEFAULT_API_URL;
}

export async function setApiUrl(url: string): Promise<void> {
  await chrome.storage.sync.set({ [API_URL_KEY]: url });
}

export async function getAuthToken(): Promise<string | null> {
  const { [AUTH_TOKEN_KEY]: token } = await chrome.storage.sync.get(AUTH_TOKEN_KEY);
  return token ?? null;
}

export async function setAuthToken(token: string | null): Promise<void> {
  if (token) {
    await chrome.storage.sync.set({ [AUTH_TOKEN_KEY]: token });
  } else {
    await chrome.storage.sync.remove(AUTH_TOKEN_KEY);
  }
}

export async function getLocalInsight(
  threadKey: string,
): Promise<ThreadInsight | null> {
  const key = `${CACHE_PREFIX}${threadKey}`;
  const { [key]: data } = await chrome.storage.local.get(key);
  return data ?? null;
}

export async function setLocalInsight(
  threadKey: string,
  insight: ThreadInsight,
): Promise<void> {
  const key = `${CACHE_PREFIX}${threadKey}`;
  await chrome.storage.local.set({ [key]: insight });
}

import type { ThreadInsight } from "@inbox-lenz/shared";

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

function decodeJwt(token: string): any {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const payload = decodeJwt(token);
  if (!payload || !payload.exp) return true;
  const now = Math.floor(Date.now() / 1000);
  return now > payload.exp - 60;
}

export async function getAuthToken(): Promise<string | null> {
  const { [AUTH_TOKEN_KEY]: token } = await chrome.storage.sync.get(AUTH_TOKEN_KEY);

  if (token && !isTokenExpired(token)) {
    return token;
  }

  try {
    const response = await new Promise<any>((resolve) => {
      chrome.runtime.sendMessage({ type: "INBOX_LENZ_REFRESH_AUTH" }, (res) => {
        resolve(res);
      });
    });

    if (response?.ok && response.token) {
      return response.token;
    }
  } catch (e) {
    console.error("Failed to refresh auth token from background:", e);
  }

  return null;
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

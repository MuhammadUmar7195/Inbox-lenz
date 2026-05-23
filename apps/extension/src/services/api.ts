import type {
  HistoryEntry,
  ProcessThreadRequest,
  ProcessThreadResponse,
  UserProfile,
} from "@inbox-lenz/shared";
import { getApiUrl, getAuthToken } from "./storage";

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const base = await getApiUrl();
  const token = await getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${base}${path}`, { ...options, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { message?: string }).message ??
        (body as { error?: string }).error ??
        `API error ${res.status}`,
    );
  }
  return res.json() as Promise<T>;
}

export async function fetchProfile(): Promise<UserProfile> {
  return request<UserProfile>("/api/me");
}

export async function processThread(
  body: ProcessThreadRequest,
): Promise<ProcessThreadResponse> {
  return request<ProcessThreadResponse>("/api/threads/process", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function fetchHistory(): Promise<HistoryEntry[]> {
  const data = await request<{ items: HistoryEntry[] }>("/api/history");
  return data.items;
}

import type {
  HistoryEntry,
  ProcessThreadRequest,
  ProcessThreadResponse,
  UserProfile,
} from "@inbox-lenz/shared";
import { getApiUrl, getAuthToken } from "./storage";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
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
): Promise<ProcessThreadResponse & { jobId?: string; status?: string }> {
  return request<ProcessThreadResponse & { jobId?: string; status?: string }>(
    "/api/threads/process",
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export async function fetchThreadStatus(
  jobId: string,
): Promise<{ status: string; error?: string }> {
  return request<{ status: string; error?: string }>(`/api/threads/status/${jobId}`);
}

export async function fetchHistory(): Promise<HistoryEntry[]> {
  const data = await request<{ items: HistoryEntry[] }>("/api/history");
  return data.items;
}

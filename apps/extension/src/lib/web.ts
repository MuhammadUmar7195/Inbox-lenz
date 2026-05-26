const DEFAULT_WEB_URL = "http://localhost:3000";

export function getWebUrl(): string {
  return (
    process.env.PLASMO_PUBLIC_WEB_URL ??
    process.env.PLASMO_PUBLIC_APP_URL ??
    DEFAULT_WEB_URL
  );
}

export function webPath(path: string, params?: Record<string, string>): string {
  const base = getWebUrl().replace(/\/$/, "");
  const url = new URL(path.startsWith("/") ? path : `/${path}`, base);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }
  }
  return url.toString();
}

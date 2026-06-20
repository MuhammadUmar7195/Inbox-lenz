import type { HistoryEntry, UserProfile } from "@inbox-lenz/shared";
import { useEffect, useState } from "react";
import logoUrl from "url:../assets/icon.png";
import productImage from "url:../assets/product-image.png";
import { HistoryPanel } from "~components/HistoryPanel";
import { fetchHistory, fetchProfile } from "~services/api";
import { getAuthToken } from "~services/storage";
import { getWebUrl, webPath } from "./lib/web";
import "./style.css";

function IndexPopup() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasToken, setHasToken] = useState(false);

  const refreshAuthState = async () => {
    const token = await getAuthToken();
    setHasToken(!!token);
    return !!token;
  };

  const loadData = async () => {
    const connected = await refreshAuthState();
    if (!connected) {
      setProfile(null);
      setHistory([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [p, h] = await Promise.all([fetchProfile(), fetchHistory()]);
      setProfile(p);
      setHistory(h);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    const onFocus = () => void loadData();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const openWeb = (path: string) => {
    const extId = chrome.runtime.id;
    void chrome.tabs.create({
      url: webPath(path, { ext: extId }),
    });
  };

  const summarizeActiveTab = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    await chrome.tabs.sendMessage(tab.id, { type: "SUMMARIZE_THREAD" });
    window.close();
  };

  const webUrl = getWebUrl();

  return (
    <div className="inbox-lenz-container flex h-[580px] w-[360px] flex-col bg-white p-5 text-sm text-zinc-900">
      <header className="mb-4 flex flex-none items-center gap-3">
        <img
          src={logoUrl}
          alt=""
          className="h-9 w-9 rounded-xl shadow-sm ring-1 ring-zinc-200"
        />
        <div>
          <h1 className="font-heading text-sm font-extrabold leading-tight text-zinc-900">
            Inbox Lenz
          </h1>
          <p className="text-[11px] font-semibold text-zinc-500">
            Understand email threads in under 30 seconds
          </p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col">
        {!hasToken ? (
          <>
            <section className="mb-4 flex-none rounded-2xl border border-brand-100 bg-brand-50/50 p-4 shadow-sm">
              <p className="text-xs font-semibold leading-relaxed text-zinc-600">
                Sign in on the website to use free summaries and sync your account.
              </p>
              <div className="mt-3.5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => openWeb("/sign-in")}
                  className="flex-1 rounded-xl border border-brand-200 bg-white py-2 text-xs font-bold text-brand-700 shadow-sm transition-colors hover:bg-brand-50"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => openWeb("/sign-up")}
                  className="flex-1 rounded-xl bg-brand-600 py-2 text-xs font-bold text-white shadow-md shadow-brand-600/10 transition-all hover:bg-brand-700 active:scale-[0.98]"
                >
                  Sign up
                </button>
              </div>
            </section>

            <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center py-2">
              <div className="flex min-h-0 w-full flex-1 items-center justify-center">
                <img
                  src={productImage}
                  alt="Inbox Lenz Preview"
                  className="border-zinc-150 max-h-full w-full rounded-2xl border object-contain shadow-md"
                />
              </div>
              <p className="mt-3.5 max-w-[280px] text-center text-xs font-bold leading-relaxed text-zinc-500">
                Join 1,000+ smart professionals saving 2 hours every week.
              </p>
            </div>
          </>
        ) : (
          <>
            {error && (
              <p className="mb-3 flex-none rounded-xl border border-red-100 bg-red-50/80 px-3 py-2 text-xs leading-relaxed text-red-700">
                {error}
              </p>
            )}

            {profile && (
              <section className="mb-4 flex flex-none flex-col gap-1 rounded-2xl border border-brand-100 bg-brand-50/50 p-4 shadow-sm">
                <p className="text-xs font-bold text-zinc-500">{profile.email}</p>
                <p className="mt-0.5 text-xs font-extrabold text-brand-700">
                  Plan: {profile.plan}
                  {profile.plan === "free"
                    ? ` · ${profile.summariesThisWeek}/${profile.summariesLimit} summaries this week`
                    : " · unlimited summaries"}
                </p>
                {profile.plan === "free" && (
                  <button
                    type="button"
                    onClick={() => openWeb("/checkout")}
                    className="mt-3 w-full rounded-xl bg-brand-600 py-2 text-xs font-bold text-white shadow-md shadow-brand-600/15 transition-all hover:bg-brand-700"
                  >
                    Upgrade to Pro
                  </button>
                )}
              </section>
            )}

            <section className="mb-3 flex-none">
              <button
                type="button"
                onClick={() => void summarizeActiveTab()}
                disabled={!hasToken}
                className="w-full rounded-xl bg-gradient-to-r from-brand-600 to-blue-500 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-md shadow-brand-600/20 transition-all hover:from-brand-500 hover:to-blue-400 hover:shadow-lg active:scale-[0.98] disabled:opacity-50"
              >
                Summarize open thread
              </button>
            </section>

            <button
              type="button"
              onClick={() => void loadData()}
              className="mb-4 w-full flex-none rounded-xl border border-zinc-200 bg-white py-2 text-xs font-bold text-zinc-500 shadow-sm transition hover:bg-zinc-50"
            >
              Refresh account
            </button>
          </>
        )}

        {hasToken && (
          <section className="flex min-h-0 flex-1 flex-col">
            <h2 className="mb-2 flex-none text-[10px] font-extrabold uppercase tracking-[0.15em] text-brand-600">
              History
            </h2>
            <HistoryPanel items={history} loading={loading} />
          </section>
        )}
      </div>

      <footer className="mt-4 flex-none border-t border-zinc-100 pt-3 text-[10px] font-semibold text-zinc-400">
        <div className="flex items-center justify-between">
          <span>Auth at {webUrl.replace(/^https?:\/\//, "")}</span>
          {hasToken && (
            <button
              onClick={() => openWeb("/")}
              className="font-bold text-brand-600 transition-colors hover:text-brand-700"
            >
              Sign out from website
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default IndexPopup;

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
    <div className="inbox-lenz-container flex h-[580px] w-[360px] flex-col p-4 text-sm text-gray-900">
      <header className="mb-4 flex flex-none items-center gap-2">
        <img src={logoUrl} alt="" className="h-9 w-9 rounded-lg shadow-sm" />
        <div>
          <h1 className="font-heading text-lg leading-tight text-black">Inbox Lenz</h1>
          <p className="text-xs text-gray-500">
            Understand email threads in under 30 seconds
          </p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col">
        {!hasToken ? (
          <>
            <section className="mb-4 flex-none rounded-lg border border-brand-100 bg-brand-50 p-4">
              <p className="text-sm font-medium leading-relaxed text-gray-700">
                Sign in on the website to use free summaries and sync your account.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => openWeb("/sign-in")}
                  className="flex-1 rounded-md border border-brand-200 bg-white py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => openWeb("/sign-up")}
                  className="flex-1 rounded-md bg-brand-600 py-2 text-xs font-semibold text-white hover:bg-brand-700"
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
                  className="max-h-full w-full rounded-lg border border-gray-100 object-contain shadow-sm"
                />
              </div>
              <p className="mt-3 max-w-[280px] text-center text-xs font-medium leading-relaxed text-gray-500">
                Join 1,000+ smart professionals saving 2 hours every week.
              </p>
            </div>
          </>
        ) : (
          <>
            {error && (
              <p className="mb-3 flex-none rounded-md bg-red-50 px-2 py-1.5 text-xs text-red-700">
                {error}
              </p>
            )}

            {profile && (
              <section className="mb-4 flex-none rounded-xl border border-brand-100 bg-brand-50/50 px-3 py-2.5">
                <p className="text-xs font-medium text-gray-600">{profile.email}</p>
                <p className="mt-0.5 text-xs font-bold text-brand-700">
                  Plan: {profile.plan}
                  {profile.plan === "free"
                    ? ` · ${profile.summariesThisWeek}/${profile.summariesLimit} summaries this week`
                    : " · unlimited summaries"}
                </p>
                {profile.plan === "free" && (
                  <button
                    type="button"
                    onClick={() => openWeb("/checkout")}
                    className="mt-2.5 w-full rounded-lg bg-brand-600 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
                  >
                    Upgrade to Pro
                  </button>
                )}
              </section>
            )}

            <section className="mb-4 flex-none">
              <button
                type="button"
                onClick={() => void summarizeActiveTab()}
                disabled={!hasToken}
                className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
              >
                Summarize open thread
              </button>
            </section>

            <button
              type="button"
              onClick={() => void loadData()}
              className="mb-4 w-full flex-none rounded-lg border border-gray-200 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Refresh account
            </button>
          </>
        )}

        {hasToken && (
          <section className="flex min-h-0 flex-1 flex-col">
            <h2 className="mb-2 flex-none text-[11px] font-bold uppercase tracking-wider text-black">
              History
            </h2>
            <HistoryPanel items={history} loading={loading} />
          </section>
        )}
      </div>

      <footer className="mt-4 flex-none border-t border-gray-100 pt-3 text-[10px] font-medium text-gray-400">
        <div className="flex items-center justify-between">
          <span>Auth at {webUrl.replace(/^https?:\/\//, "")}</span>
          {hasToken && (
            <button
              onClick={() => openWeb("/")}
              className="font-bold text-brand-600 hover:underline"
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

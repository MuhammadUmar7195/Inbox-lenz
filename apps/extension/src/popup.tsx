import "./style.css";
import logoUrl from "url:../assets/logo.svg";
import { useEffect, useState } from "react";
import type { HistoryEntry, UserProfile } from "@inbox-lenz/shared";
import { HistoryPanel } from "~components/HistoryPanel";
import { fetchHistory, fetchProfile } from "~services/api";
import { getAuthToken } from "~services/storage";
import { getWebUrl, webPath } from "~lib/web";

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
    <div className="w-[360px] p-4 font-sans text-sm text-gray-900">
      <header className="mb-4 flex items-center gap-2">
        <img src={logoUrl} alt="" className="h-9 w-9" />
        <div>
          <h1 className="text-lg font-bold text-brand-700">Inbox Lenz</h1>
          <p className="text-xs text-gray-500">
            Understand email threads in under 30 seconds
          </p>
        </div>
      </header>

      {!hasToken ? (
        <section className="mb-4 rounded-lg border border-brand-100 bg-brand-50 p-4">
          <p className="text-sm text-gray-700">
            Sign in on the website to use free summaries and connect this extension.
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
          <button
            type="button"
            onClick={() => openWeb("/connect-extension")}
            className="mt-2 w-full text-xs font-medium text-brand-600 hover:underline"
          >
            Already signed in? Connect extension
          </button>
        </section>
      ) : (
        <>
          {error && (
            <p className="mb-3 rounded-md bg-red-50 px-2 py-1.5 text-xs text-red-700">
              {error}
            </p>
          )}

          {profile && (
            <section className="mb-4 rounded-lg bg-brand-50 px-3 py-2">
              <p className="text-xs text-gray-600">{profile.email}</p>
              <p className="text-xs font-medium text-brand-700">
                Plan: {profile.plan}
                {profile.plan === "free" &&
                  ` · ${profile.summariesThisWeek}/${profile.summariesLimit} summaries this week`}
              </p>
              {profile.plan === "free" && (
                <button
                  type="button"
                  onClick={() => openWeb("/checkout")}
                  className="mt-2 w-full rounded-md bg-brand-600 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  Upgrade plan
                </button>
              )}
            </section>
          )}

          <section className="mb-4">
            <button
              type="button"
              onClick={() => void summarizeActiveTab()}
              disabled={!hasToken}
              className="w-full rounded-md bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
            >
              Summarize open thread
            </button>
          </section>

          <button
            type="button"
            onClick={() => void loadData()}
            className="mb-4 w-full rounded-md border border-gray-200 py-1.5 text-xs text-gray-600 hover:bg-gray-50"
          >
            Refresh account
          </button>
        </>
      )}

      {hasToken && (
        <section>
          <h2 className="mb-2 text-xs font-semibold uppercase text-gray-500">
            History
          </h2>
          <HistoryPanel items={history} loading={loading} />
        </section>
      )}

      <footer className="mt-4 border-t border-gray-100 pt-3 text-[10px] text-gray-400">
        Auth at {webUrl.replace(/^https?:\/\//, "")} · Install → Sign in → Summarize
      </footer>
    </div>
  );
}

export default IndexPopup;

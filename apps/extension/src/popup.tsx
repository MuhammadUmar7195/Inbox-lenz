import "./style.css";
import { useEffect, useState } from "react";
import type { HistoryEntry, UserProfile } from "@inbox-lenz/shared";
import { HistoryPanel } from "~components/HistoryPanel";
import { fetchHistory, fetchProfile } from "~services/api";
import {
  getApiUrl,
  getAuthToken,
  setApiUrl,
  setAuthToken,
} from "~services/storage";

function IndexPopup() {
  const [apiUrl, setApiUrlState] = useState("http://localhost:3001");
  const [token, setToken] = useState("");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void (async () => {
      setApiUrlState(await getApiUrl());
      const t = await getAuthToken();
      if (t) setToken(t);
    })();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [p, h] = await Promise.all([fetchProfile(), fetchHistory()]);
      setProfile(p);
      setHistory(h);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    await setApiUrl(apiUrl);
    await setAuthToken(token.trim() || null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    await loadData();
  };

  const summarizeActiveTab = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    await chrome.tabs.sendMessage(tab.id, { type: "SUMMARIZE_THREAD" });
    window.close();
  };

  return (
    <div className="w-[360px] p-4 font-sans text-sm text-gray-900">
      <header className="mb-4">
        <h1 className="text-lg font-bold text-brand-700">Inbox Lenz</h1>
        <p className="text-xs text-gray-500">
          Understand email threads in under 30 seconds
        </p>
      </header>

      <section className="mb-4 space-y-2">
        <label className="block text-xs font-medium text-gray-600">
          API URL
        </label>
        <input
          type="url"
          value={apiUrl}
          onChange={(e) => setApiUrlState(e.target.value)}
          className="w-full rounded-md border border-gray-200 px-2 py-1.5 text-sm"
        />
        <label className="block text-xs font-medium text-gray-600">
          Auth token (Clerk session JWT)
        </label>
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Optional when DEV_BYPASS_AUTH=true"
          className="w-full rounded-md border border-gray-200 px-2 py-1.5 text-sm"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void saveSettings()}
            className="flex-1 rounded-md bg-brand-600 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            {saved ? "Saved" : "Save & connect"}
          </button>
          <button
            type="button"
            onClick={() => void loadData()}
            className="rounded-md border border-gray-200 px-3 py-2 text-xs hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>
      </section>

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
              ` · ${profile.summariesToday}/${profile.summariesLimit} summaries today`}
          </p>
        </section>
      )}

      <section className="mb-4">
        <button
          type="button"
          onClick={() => void summarizeActiveTab()}
          className="w-full rounded-md bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Summarize open thread
        </button>
      </section>

      <section>
        <h2 className="mb-2 text-xs font-semibold uppercase text-gray-500">
          History
        </h2>
        <HistoryPanel items={history} loading={loading} />
      </section>

      <footer className="mt-4 border-t border-gray-100 pt-3 text-[10px] text-gray-400">
        Install → Login → Open email → Summarize → Send reply
      </footer>
    </div>
  );
}

export default IndexPopup;

import type { ThreadInsight } from "@inbox-lenz/shared";
import cssText from "data-text:../style.css";
import type { PlasmoCSConfig } from "plasmo";
import { useCallback, useEffect, useState } from "react";
import logoUrl from "url:../../assets/icon.png";
import { InsightPanel } from "~components/InsightPanel";
import { processThread as apiProcessThread, fetchThreadStatus } from "~services/api";
import { parseGmailThread } from "~services/gmail-parser";
import { parseOutlookThread } from "~services/outlook-parser";
import { getAuthToken, getLocalInsight, setLocalInsight } from "~services/storage";
import { webPath } from "../lib/web";

export const config: PlasmoCSConfig = {
  matches: [
    "https://mail.google.com/*",
    "https://outlook.live.com/*",
    "https://outlook.office.com/*",
    "https://outlook.office365.com/*",
    "http://localhost:3000/*",
    "https://inboxlenz.site/*",
    "https://www.inboxlenz.site/*",
    "https://*.inboxlenz.site/*",
  ],
  run_at: "document_idle",
};

export const getStyle = () => {
  const style = document.createElement("style");
  style.textContent = cssText;
  return style;
};

const PANEL_ID = "inbox-lenz-root";
const FAB_ID = "inbox-lenz-fab";

function getProvider(): "gmail" | "outlook" {
  return location.hostname.includes("mail.google.com") ? "gmail" : "outlook";
}

function parseThread() {
  const provider = getProvider();
  const parsed = provider === "gmail" ? parseGmailThread() : parseOutlookThread();
  return parsed ? { ...parsed, provider } : null;
}

async function waitForParsedThread(
  maxWaitMs = 3000,
  intervalMs = 100,
): Promise<ReturnType<typeof parseThread>> {
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    const result = parseThread();
    if (result) return result;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  return null;
}

function InboxLenzWidget() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isOnConnectPage, setIsOnConnectPage] = useState(false);

  useEffect(() => {
    const checkPath = () => {
      setIsOnConnectPage(window.location.pathname.includes("/connect-extension"));
    };

    checkPath();

    const observer = new MutationObserver(() => checkPath());
    const titleEl = document.querySelector("title");
    if (titleEl) {
      observer.observe(titleEl, { childList: true });
    }

    const interval = setInterval(checkPath, 1000);

    return () => {
      observer.disconnect();
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (isOnConnectPage) {
      const announce = () => {
        window.postMessage(
          { type: "INBOX_LENZ_EXTENSION_READY", extensionId: chrome.runtime.id },
          "*",
        );
      };

      announce();

      const interval = setInterval(announce, 1000);
      const timeout = setTimeout(() => clearInterval(interval), 5000);

      const handleMessage = (event: MessageEvent) => {
        if (event.data?.type === "INBOX_LENZ_PING_EXTENSION") {
          announce();
        }
      };
      window.addEventListener("message", handleMessage);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
        window.removeEventListener("message", handleMessage);
      };
    }
  }, [isOnConnectPage]);

  const [error, setError] = useState<string | null>(null);
  const [insight, setInsight] = useState<ThreadInsight | null>(null);
  const [cached, setCached] = useState(false);

  const runSummarize = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    setOpen(true);

    // Wait for Gmail/Outlook to finish rendering the email body (lazy-loaded DOM)
    const parsed = await waitForParsedThread();
    if (!parsed) {
      setError(
        "Could not read this email thread. Please click on an email conversation to open it, then try again.",
      );
      setLoading(false);
      return;
    }

    const cacheKey = `${parsed.provider}:${parsed.threadId}`;
    if (!force) {
      const local = await getLocalInsight(cacheKey);
      if (local) {
        setInsight(local);
        setCached(true);
        setLoading(false);
        return;
      }
    }

    try {
      const token = await getAuthToken();
      if (!token) {
        setError(`Please sign in to use Inbox Lenz.`);
        setOpen(true);
        setLoading(false);
        return;
      }

      const res = await apiProcessThread({
        threadId: parsed.threadId,
        subject: parsed.subject,
        provider: parsed.provider,
        messages: parsed.messages,
      });

      if (res.insight) {
        setInsight(res.insight);
        setCached(res.cached);
        await setLocalInsight(cacheKey, res.insight);
        setOpen(true);
        return;
      }

      // If queued, poll for status
      if (res.jobId) {
        let attempts = 0;
        const maxAttempts = 60;

        while (attempts < maxAttempts) {
          // Wait 1 second before polling
          await new Promise((resolve) => setTimeout(resolve, 1000));
          attempts++;

          const statusRes = await fetchThreadStatus(res.jobId);

          if (statusRes.status === "completed") {
            const finalRes = await apiProcessThread({
              threadId: parsed.threadId,
              subject: parsed.subject,
              provider: parsed.provider,
              messages: parsed.messages,
            });
            if (finalRes.insight) {
              setInsight(finalRes.insight);
              setCached(finalRes.cached);
              await setLocalInsight(cacheKey, finalRes.insight);
              setOpen(true);
              return;
            }
            // Job done but insight missing — shouldn't happen after our cache fix
            throw new Error(
              "Summarization completed but no insight was returned. Please try again.",
            );
          } else if (statusRes.status === "failed") {
            throw new Error(statusRes.error ?? "Background summarization failed.");
          }
          // Otherwise still active/waiting — continue polling
        }
        throw new Error("Summarization timed out. Please try again.");
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to summarize";
      const isAuthError =
        msg.includes("401") || msg.toLowerCase().includes("unauthorized");
      const limitReached =
        msg.toLowerCase().includes("limit") || msg.toLowerCase().includes("upgrade");

      if (isAuthError) {
        setError("Your session has expired. Please sign in again to use Inbox Lenz.");
      } else if (limitReached) {
        setError(`${msg} Upgrade at ${webPath("/checkout")}`);
      } else {
        setError(msg);
      }
      setOpen(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const onMessage = (
      msg: { type?: string },
      _sender: chrome.runtime.MessageSender,
      sendResponse: (r: unknown) => void,
    ) => {
      if (msg.type === "SUMMARIZE_THREAD") {
        runSummarize(true).then(() => sendResponse({ ok: true }));
        return true;
      }
    };
    chrome.runtime.onMessage.addListener(onMessage);
    return () => chrome.runtime.onMessage.removeListener(onMessage);
  }, [runSummarize]);

  const copyReply = async (text: string) => {
    await navigator.clipboard.writeText(text);
  };

  if (window.location.pathname.includes("/connect-extension")) {
    return null;
  }

  return (
    <div className="inbox-lenz-container">
      <button
        id={FAB_ID}
        type="button"
        onClick={() => (open ? setOpen(false) : runSummarize())}
        className="fixed bottom-6 right-6 z-[99999] flex h-12 items-center gap-2 rounded-full bg-brand-600 pl-3 pr-4 text-sm font-semibold text-white shadow-lg hover:bg-brand-700"
      >
        <img src={logoUrl} alt="" className="h-7 w-7" />
        {loading ? "Analyzing…" : "Inbox Lenz"}
      </button>

      {open && (
        <div
          id={PANEL_ID}
          className="fixed bottom-20 right-6 z-[99998] flex max-h-[calc(100vh-120px)] w-[380px] flex-col overflow-hidden rounded-[20px] border border-zinc-200/80 bg-white shadow-2xl"
        >
          {insight ? (
            <InsightPanel
              insight={insight}
              cached={cached}
              loading={loading}
              error={error}
              onRefresh={() => runSummarize(true)}
              onCopyReply={copyReply}
              onClose={() => setOpen(false)}
            />
          ) : (
            <div className="p-3 text-sm text-gray-600">
              {loading ? "Analyzing thread…" : (error ?? "No insight yet.")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default InboxLenzWidget;

"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Props = {
  extensionId: string;
};

export function ConnectExtensionClient({ extensionId: initialExtensionId }: Props) {
  const { getToken } = useAuth();
  const { user } = useUser();
  const [detectedId, setDetectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const effectiveExtensionId = initialExtensionId || detectedId || "";

  useEffect(() => {
    if (initialExtensionId) {
      setDetectedId(initialExtensionId);
    }
  }, [initialExtensionId]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "INBOX_LENZ_EXTENSION_READY" && event.data?.extensionId) {
        console.log("Extension detected:", event.data.extensionId);
        setDetectedId(event.data.extensionId);
      }
    };
    window.addEventListener("message", handleMessage);

    const ping = () => {
      window.postMessage({ type: "INBOX_LENZ_PING_EXTENSION" }, "*");
    };

    const interval = setInterval(() => {
      if (!detectedId) ping();
    }, 500);

    const timeout = setTimeout(() => clearInterval(interval), 5000);

    return () => {
      window.removeEventListener("message", handleMessage);
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [detectedId]);

  useEffect(() => {
    if (status === "ok") {
      const timer = setTimeout(() => {
        window.location.href = "https://mail.google.com/mail/u/0/#inbox";
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const connect = useCallback(async () => {
    setStatus("sending");
    setError(null);

    try {
      const token = await getToken({ template: "extension" });
      if (!token) {
        throw new Error("Could not get session token. Try signing in again.");
      }

      const extId = effectiveExtensionId.trim();
      if (!extId) {
        throw new Error(
          "Extension not detected. Please ensure the Inbox Lenz extension is installed, then try clicking 'Refresh page' below.",
        );
      }

      const chromeApi = (
        window as Window & {
          chrome?: {
            runtime?: {
              sendMessage: (
                id: string,
                msg: unknown,
                cb: (res: { ok?: boolean; error?: string }) => void,
              ) => void;
              lastError?: { message?: string };
            };
          };
        }
      ).chrome;

      if (!chromeApi?.runtime?.sendMessage) {
        throw new Error(
          "Chrome extension API not available. Open this page from the extension or use Chrome.",
        );
      }

      await new Promise<void>((resolve, reject) => {
        chromeApi.runtime!.sendMessage(
          extId,
          { type: "INBOX_LENZ_SET_AUTH", token },
          (response) => {
            const last = chromeApi.runtime?.lastError;
            if (last?.message) {
              reject(new Error(last.message));
              return;
            }
            if (response?.ok) {
              localStorage.setItem("inbox-lenz-extension-id", extId);
              resolve();
            } else {
              reject(new Error(response?.error ?? "Extension did not accept token"));
            }
          },
        );
      });

      setStatus("ok");
      setError(null);
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Failed to connect");
    }
  }, [effectiveExtensionId, getToken]);

  return (
    <div className="mt-10 space-y-4">
      <div className="card border-brand-200/60 bg-brand-50/40 p-5 text-sm dark:border-brand-500/30 dark:bg-brand-950/40">
        Signed in as{" "}
        <strong className="text-brand-700 dark:text-brand-300">
          {user?.primaryEmailAddress?.emailAddress ?? "your account"}
        </strong>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={() => void connect()}
          disabled={status === "sending" || status === "ok"}
          className="btn-primary w-full disabled:opacity-60"
        >
          {status === "sending"
            ? "Connecting…"
            : status === "ok"
              ? "Extension Connected"
              : "Connect extension now"}
        </button>

        {!detectedId && status === "idle" && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-muted w-full text-xs hover:underline"
          >
            Extension not detected? Refresh page
          </button>
        )}
      </div>

      {status === "ok" && !error && (
        <p className="rounded-xl border border-green-200 bg-green-50/80 px-4 py-3 text-sm text-green-800 dark:border-green-900 dark:bg-green-950/40 dark:text-green-200">
          Extension connected. You can close this tab and summarize threads in Gmail or
          Outlook.
        </p>
      )}

      {error && (
        <p
          className={`rounded-xl px-4 py-3 text-sm ${
            status === "ok"
              ? "border border-amber-200 bg-amber-50/80 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
              : "border border-red-200 bg-red-50/80 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          }`}
        >
          {error}
        </p>
      )}

      <p className="text-muted text-center text-xs">
        First time?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          Create an account
        </Link>
        , then return here from the extension popup.
      </p>
    </div>
  );
}

"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useRef } from "react";

/**
 * This component ensures that when a user signs out from the web app,
 * the extension's auth token is also cleared.
 */
export function ExtensionSync() {
  const { isLoaded, userId } = useAuth();
  const prevUserId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (!isLoaded) return;

    // Detect transition from signed-in to signed-out
    if (prevUserId.current && !userId) {
      const extId = localStorage.getItem("inbox-lenz-extension-id");

      if (extId) {
        const chromeApi = (window as any).chrome;
        if (chromeApi?.runtime?.sendMessage) {
          try {
            chromeApi.runtime.sendMessage(
              extId,
              { type: "INBOX_LENZ_CLEAR_AUTH" },
              (res: any) => {
                if (chromeApi.runtime.lastError) {
                  console.warn(
                    "Failed to notify extension of sign-out:",
                    chromeApi.runtime.lastError.message,
                  );
                } else {
                  console.log("Extension auth cleared:", res);
                }
              },
            );
          } catch (e) {
            console.warn("Error sending sign-out message to extension:", e);
          }
        }
      }
    }

    prevUserId.current = userId;
  }, [isLoaded, userId]);

  return null;
}

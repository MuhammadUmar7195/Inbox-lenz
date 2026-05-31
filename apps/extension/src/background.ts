import { setAuthToken } from "~services/storage";

type SetAuthMessage = {
  type: "INBOX_LENZ_SET_AUTH";
  token: string;
};

const WEB_URL = process.env.PLASMO_PUBLIC_WEB_URL ?? "http://localhost:3000";

async function refreshAuthToken(): Promise<string | null> {
  try {
    console.log("Refreshing auth token from website...");
    const response = await fetch(`${WEB_URL}/api/auth/token`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      if (response.status === 401) {
        console.log("User is not logged into the website.");
        await setAuthToken(null);
      }
      return null;
    }

    const data = await response.json();
    if (data.token) {
      console.log("Successfully refreshed token.");
      await setAuthToken(data.token);
      return data.token;
    }
    return null;
  } catch (error) {
    console.error("Failed to refresh auth token:", error);
    return null;
  }
}

chrome.runtime.onInstalled.addListener(() => {
  console.log("Inbox Lenz installed");
  void refreshAuthToken();
});

chrome.alarms.create("refresh_token", { periodInMinutes: 30 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "refresh_token") {
    void refreshAuthToken();
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "INBOX_LENZ_REFRESH_AUTH") {
    refreshAuthToken().then((token) => sendResponse({ ok: !!token, token }));
    return true;
  }
  if (message?.type === "INBOX_LENZ_CLEAR_AUTH") {
    setAuthToken(null).then(() => sendResponse({ ok: true }));
    return true;
  }
});

chrome.runtime.onMessageExternal.addListener(
  (message: { type: string; token?: string }, _sender, sendResponse) => {
    if (message?.type === "INBOX_LENZ_SET_AUTH" && typeof message.token === "string") {
      void setAuthToken(message.token).then(
        () => sendResponse({ ok: true }),
        (err: unknown) =>
          sendResponse({
            ok: false,
            error: err instanceof Error ? err.message : "Failed to save token",
          }),
      );
      return true;
    }
    if (message?.type === "INBOX_LENZ_CLEAR_AUTH") {
      void setAuthToken(null).then(
        () => sendResponse({ ok: true }),
        (err: unknown) =>
          sendResponse({
            ok: false,
            error: err instanceof Error ? err.message : "Failed to clear token",
          }),
      );
      return true;
    }
    sendResponse({ ok: false, error: "Unknown message" });
    return false;
  },
);

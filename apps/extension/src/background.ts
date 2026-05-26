import { setAuthToken } from "~services/storage";

type SetAuthMessage = {
  type: "INBOX_LENZ_SET_AUTH";
  token: string;
};

chrome.runtime.onInstalled.addListener(() => {
  console.log("Inbox Lenz installed");
});

chrome.runtime.onMessageExternal.addListener(
  (message: SetAuthMessage, _sender, sendResponse) => {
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
    sendResponse({ ok: false, error: "Unknown message" });
    return false;
  },
);

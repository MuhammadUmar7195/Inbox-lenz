import type { EmailMessage } from "@inbox-lenz/shared";

function text(el: Element | null): string {
  return (el?.textContent ?? "").trim();
}

export function parseOutlookThread(): {
  threadId: string;
  subject: string;
  messages: EmailMessage[];
} | null {
  const host = location.hostname;
  if (
    !host.includes("outlook.live.com") &&
    !host.includes("outlook.office") &&
    !host.includes("office365.com")
  ) {
    return null;
  }

  const subject =
    text(document.querySelector('[aria-label*="Subject"]')) ||
    text(document.querySelector("span[id*='Subject']")) ||
    document.title;

  const bodies = [
    ...document.querySelectorAll('[role="document"]'),
    ...document.querySelectorAll(".allowTextSelection"),
    ...document.querySelectorAll("[data-app-section='ReadingPane']"),
  ];

  const messages: EmailMessage[] = [];
  const seen = new Set<Element>();

  bodies.forEach((el, i) => {
    if (seen.has(el)) return;
    seen.add(el);
    const body = text(el);
    if (body.length < 20) return;
    messages.push({
      id: `outlook-${i}`,
      from: "unknown",
      to: [],
      subject,
      body: body.slice(0, 8000),
      date: new Date().toISOString(),
    });
  });

  if (messages.length === 0) return null;

  const threadId =
    new URLSearchParams(location.search).get("ItemID") ??
    location.pathname.replace(/\//g, "-");

  return { threadId, subject: subject || "(no subject)", messages };
}

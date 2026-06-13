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

    let from = "unknown";
    let date = new Date().toISOString();

    let parent: HTMLElement | null = el.parentElement;
    let depth = 0;
    while (parent && depth < 8) {
      const emailEl = parent.querySelector('[title*="@"]');
      if (emailEl) {
        const titleVal = emailEl.getAttribute("title")?.trim();
        if (titleVal && !titleVal.includes(" ") && titleVal.includes(".")) {
          from = titleVal;
        }
      }

      if (from === "unknown") {
        const mailtoEl = parent.querySelector('a[href^="mailto:"]');
        if (mailtoEl) {
          const email = mailtoEl.getAttribute("href")?.replace("mailto:", "").trim();
          if (email) from = email;
        }
      }

      if (from === "unknown") {
        const senderNameEl = parent.querySelector(
          '[data-sender-name], [aria-label*="From"]',
        );
        if (senderNameEl) {
          const nameVal =
            senderNameEl.getAttribute("data-sender-name") ||
            senderNameEl.textContent?.trim();
          if (nameVal) from = nameVal;
        }
      }

      const timeEl = parent.querySelector(
        'time, [title*=" AM"], [title*=" PM"], [title*="am"], [title*="pm"], [aria-label*="Sent"]',
      );
      if (timeEl) {
        const rawDate =
          timeEl.getAttribute("title") ||
          timeEl.getAttribute("aria-label") ||
          timeEl.textContent?.trim();
        if (rawDate) {
          const cleanedDate = rawDate.replace(/Sent:\s*/i, "").trim();
          const parsedTime = Date.parse(cleanedDate);
          if (!isNaN(parsedTime)) {
            date = new Date(parsedTime).toISOString();
          }
        }
      }

      if (from !== "unknown" && date !== new Date().toISOString()) {
        break;
      }

      parent = parent.parentElement;
      depth++;
    }

    messages.push({
      id: `outlook-${i}`,
      from,
      to: [],
      subject,
      body: body.slice(0, 8000),
      date,
    });
  });

  if (messages.length === 0) return null;

  const threadId =
    new URLSearchParams(location.search).get("ItemID") ??
    location.pathname.replace(/\//g, "-");

  return { threadId, subject: subject || "(no subject)", messages };
}

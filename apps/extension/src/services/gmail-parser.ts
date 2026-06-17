import type { EmailMessage } from "@inbox-lenz/shared";

function text(el: Element | null): string {
  return (el?.textContent ?? "").trim();
}

function getThreadId(): string {
  const hash = location.hash;
  const threadMatch = hash.match(/thread\/([a-zA-Z0-9]+)/);
  if (threadMatch) return threadMatch[1];
  const legacy = hash.match(/#inbox\/([a-zA-Z0-9]+)/);
  if (legacy) return legacy[1];
  return hash || location.pathname;
}

function getSubject(): string {
  const h2 = document.querySelector("h2.hP");
  if (h2) return text(h2);
  const subjectEl = document.querySelector("[data-thread-perm-id] h2");
  return text(subjectEl);
}

function parseMessageEl(el: Element, index: number): EmailMessage | null {
  const fromEl =
    el.querySelector(".gD") ?? el.querySelector("[email]") ?? el.querySelector(".go");
  const dateEl = el.querySelector(".g3");
  const bodyEl =
    el.querySelector(".a3s.aiL") ??
    el.querySelector(".ii.gt div") ??
    el.querySelector(".ii.gt") ??
    el.querySelector("[dir=ltr]") ??
    el.querySelector(".adP") ??
    el.querySelector(".Am.Al.editable") ??
    el.querySelector("div[data-message-id] > div > div");

  const from =
    fromEl?.getAttribute("email") ?? fromEl?.getAttribute("name") ?? text(fromEl);
  const body = text(bodyEl);

  if (!from && !body) return null;

  return {
    id:
      el.getAttribute("data-message-id") ??
      el.getAttribute("data-legacy-message-id") ??
      `msg-${index}`,
    from: from || "unknown",
    to: [],
    subject: getSubject(),
    body: body.slice(0, 8000),
    date: text(dateEl) || new Date().toISOString(),
    isFromUser: fromEl?.classList.contains("go") ?? false,
  };
}

export function parseGmailThread(): {
  threadId: string;
  subject: string;
  messages: EmailMessage[];
} | null {
  if (!location.hostname.includes("mail.google.com")) return null;

  const messageEls = [
    ...document.querySelectorAll(".gs"),
    ...document.querySelectorAll("[data-message-id]"),
    ...document.querySelectorAll("[data-legacy-message-id]"),
    ...document.querySelectorAll(".adn"),
  ].filter((el, i, arr) => arr.indexOf(el) === i);

  const messages = messageEls
    .map((el, i) => parseMessageEl(el, i))
    .filter((m): m is EmailMessage => m !== null && m.body.length > 10);

  if (messages.length === 0) return null;

  return {
    threadId: getThreadId(),
    subject: getSubject() || "(no subject)",
    messages,
  };
}

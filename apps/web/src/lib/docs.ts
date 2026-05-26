export const DOC_SECTIONS = [
  {
    id: "getting-started",
    title: "Getting started",
    content: [
      "Install the Inbox Lenz Chrome extension from the Chrome Web Store (or load unpacked in development).",
      "Create an account on this website and sign in with Clerk.",
      "Open Connect extension to link your browser session to the extension.",
      "Open Gmail or Outlook, select a thread, and click the Inbox Lenz floating button or use the popup.",
    ],
  },
  {
    id: "summarize",
    title: "Summarizing a thread",
    content: [
      "The extension parses the visible email thread locally, then sends structured messages to the Inbox Lenz API.",
      "You receive a Thread TLDR, action items with owners and deadlines, contradictions, unresolved questions, and reply drafts.",
      "Results are cached locally so reopening the same thread is instant.",
    ],
  },
  {
    id: "plans",
    title: "Plans & limits",
    content: [
      "Free: 20 summaries per week (Monday–Sunday UTC).",
      "Pro: $5 per 3 months, unlimited summaries.",
      "When you hit the free limit, use Upgrade plan in the extension to open checkout on this site.",
    ],
  },
  {
    id: "privacy",
    title: "Privacy & data",
    content: [
      "We do not use your private emails to train public models.",
      "Use DELETE /api/me/data via the API or contact support to remove stored summaries.",
      "Auth tokens are issued by Clerk and validated by our backend on every request.",
    ],
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting",
    content: [
      "If summarization fails, ensure you are signed in on the website and have connected the extension.",
      "Refresh the email tab and try again on an open conversation (not just the inbox list).",
      "For Outlook, supported hosts include outlook.live.com and Microsoft 365 web mail.",
    ],
  },
] as const;

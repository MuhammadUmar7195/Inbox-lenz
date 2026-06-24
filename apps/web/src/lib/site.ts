export const SITE = {
  name: "Inbox Lenz",
  tagline:
    "Summarize long email threads, generate smart replies, and extract action items instantly in Gmail and Outlook.",
  supportEmail: "support@inboxlenz.site",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;

export const PLANS = {
  free: {
    id: "free" as const,
    name: "Free",
    price: "$0",
    period: "/ week",
    summaries: "15 summaries per week",
    features: [
      { text: "Gmail & Outlook support", included: true },
      { text: "Thread TLDR & action items", included: true },
      { text: "Smart reply drafts", included: true },
      { text: "Local cache in extension", included: true },
      { text: "Email history resets every week", included: false },
    ],
  },
  pro: {
    id: "pro" as const,
    name: "Pro",
    price: "$10",
    period: "/ month",
    lemonSqueezyVariantId: process.env.NEXT_PUBLIC_LS_VARIANT_ID ?? "",
    summaries: "Unlimited summaries",
    features: [
      { text: "Everything in Free", included: true },
      { text: "Unlimited summaries", included: true },
      { text: "Priority support", included: true },
      { text: "Early access to new features", included: true },
      { text: "Cannot lose email history", included: true },
    ],
  },
} as const;

export const SITE = {
  name: "Inbox Lenz",
  tagline: "Turn overloaded email inboxes into actionable knowledge",
  supportEmail: "support@inboxlenz.com",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;

export const PLANS = {
  free: {
    id: "free" as const,
    name: "Free",
    price: "$0",
    period: "forever",
    summaries: "20 summaries per week",
    features: [
      "Gmail & Outlook support",
      "Thread TLDR & action items",
      "Smart reply drafts",
      "Local cache in extension",
    ],
  },
  pro: {
    id: "pro" as const,
    name: "Pro",
    price: "$5",
    period: "per 3 months",
    summaries: "Unlimited summaries",
    features: [
      "Everything in Free",
      "Unlimited summaries",
      "Priority support",
      "Early access to new features",
    ],
  },
} as const;

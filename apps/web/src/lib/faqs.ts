import type { FaqItem } from "@/components/FaqAccordion";

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is Inbox Lenz?",
    answer:
      "Inbox Lenz is a Chrome extension that summarizes Gmail and Outlook email threads with AI—surfacing TLDRs, action items, contradictions, and smart reply drafts in under 30 seconds.",
  },
  {
    question: "How does the free plan work?",
    answer:
      "Free accounts get 20 summaries per week (resets each Monday UTC). Sign up on the website, connect the extension, and start summarizing threads from Gmail or Outlook.",
  },
  {
    question: "What does Pro include?",
    answer:
      "Pro costs $5 every 3 months and removes the weekly summary cap so you get unlimited access for heavy inbox workflows.",
  },
  {
    question: "Where do I sign in?",
    answer:
      "Authentication happens on inboxlenz.com (this site) via Clerk. After signing in, open Connect extension to link your session to the Chrome extension.",
  },
  {
    question: "Is my email content stored?",
    answer:
      "Only the minimum content needed for summarization is sent to our API. You can delete your data anytime from account settings or by contacting support.",
  },
  {
    question: "How do I upgrade from the extension?",
    answer:
      'Click "Upgrade plan" in the extension popup. You will be taken to checkout on this site where you sign in with the same email and complete payment.',
  },
];

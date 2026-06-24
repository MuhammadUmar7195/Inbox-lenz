export type EmailMessage = {
  id: string;
  from: string;
  to: string[];
  subject: string;
  body: string;
  date: string;
  isFromUser?: boolean;
};

export type ActionItem = {
  description: string;
  owner: string | null;
  deadline: string | null;
  status: "open" | "done" | "blocked";
};

export type Contradiction = {
  summary: string;
  messages: string[];
};

export type ReplyDraft = {
  text: string;
  label: string;
  isBest: boolean;
};

export type ThreadInsight = {
  threadId: string;
  tldr: string;
  actionItems: ActionItem[];
  owners: string[];
  deadlines: string[];
  contradictions: Contradiction[];
  unresolvedQuestions: string[];
  replyDrafts: ReplyDraft[];
  historicalContext: string | null;
};

export type ProcessThreadRequest = {
  threadId: string;
  subject: string;
  messages: EmailMessage[];
  provider: "gmail" | "outlook";
};

export type ProcessThreadResponse = {
  insight: ThreadInsight | null;
  cached: boolean;
  summariesRemaining: number | null;
  jobId?: string;
  status?: "queued";
};

export type HistoryEntry = {
  id: string;
  threadId: string;
  subject: string;
  tldr: string;
  provider: "gmail" | "outlook";
  createdAt: string;
};

export type UserProfile = {
  id: string;
  email: string;
  plan: "free" | "pro";
  summariesThisWeek: number;
  summariesLimit: number;
};

export const FREE_WEEKLY_SUMMARY_LIMIT = 15;

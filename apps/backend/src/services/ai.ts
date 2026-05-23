import OpenAI from "openai";
import type {
  ActionItem,
  Contradiction,
  EmailMessage,
  ThreadInsight,
} from "@inbox-lenz/shared";
import { config } from "../config.js";
import {
  chunkMessages,
  detectDuplicateQuestions,
  formatThreadForPrompt,
} from "./email-parser.js";

const groq = config.groqApiKey
  ? new OpenAI({
      apiKey: config.groqApiKey,
      baseURL: "https://api.groq.com/openai/v1",
    })
  : null;

const model = config.groqModel;

const INSIGHT_SCHEMA = `{
  "tldr": "string - 2-4 sentence thread summary",
  "actionItems": [{"description": "string", "owner": "string|null", "deadline": "string|null", "status": "open|done|blocked"}],
  "owners": ["string"],
  "deadlines": ["string"],
  "contradictions": [{"summary": "string", "messages": ["string"]}],
  "unresolvedQuestions": ["string"],
  "replyDrafts": ["string - 1-3 reply options"],
  "historicalContext": "string|null - related themes from this thread only"
}`;

function mockInsight(
  threadId: string,
  messages: EmailMessage[],
  duplicateQuestions: string[],
): ThreadInsight {
  const last = messages[messages.length - 1];
  return {
    threadId,
    tldr: `Thread with ${messages.length} message(s). Latest from ${last?.from ?? "unknown"}: ${(last?.body ?? "").slice(0, 200)}…`,
    actionItems: [
      {
        description: "Review thread summary and confirm next steps",
        owner: null,
        deadline: null,
        status: "open",
      },
    ],
    owners: [...new Set(messages.map((m) => m.from))].slice(0, 5),
    deadlines: [],
    contradictions: [],
    unresolvedQuestions: duplicateQuestions.slice(0, 3),
    replyDrafts: [
      "Thanks for the update. I'll review and get back to you shortly.",
      "Acknowledged — aligning on next steps and will follow up by EOD.",
    ],
    historicalContext:
      messages.length > 3
        ? "Multi-message thread; earlier messages establish ongoing discussion context."
        : null,
  };
}

export async function generateThreadInsight(
  threadId: string,
  subject: string,
  messages: EmailMessage[],
): Promise<ThreadInsight> {
  const duplicateQuestions = detectDuplicateQuestions(messages);
  const chunks = chunkMessages(messages);

  if (!groq) {
    return mockInsight(threadId, messages, duplicateQuestions);
  }

  const chunkSummaries: string[] = [];

  for (const chunk of chunks) {
    const threadText = formatThreadForPrompt(chunk);
    const res = await groq.chat.completions.create({
      model: model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You analyze email threads for Inbox Lenz. Extract semantic meaning, unresolved questions, action ownership, deadlines, and contradictions. Return JSON matching: ${INSIGHT_SCHEMA}`,
        },
        {
          role: "user",
          content: `Subject: ${subject}\n\nThread:\n${threadText}`,
        },
      ],
    });

    const raw = res.choices[0]?.message?.content ?? "{}";
    try {
      const parsed = JSON.parse(raw) as Partial<ThreadInsight>;
      chunkSummaries.push(parsed.tldr ?? "");
    } catch {
      chunkSummaries.push(raw.slice(0, 500));
    }
  }

  const mergeRes = await groq.chat.completions.create({
    model: model,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `Merge chunk analyses into one structured insight. Detect contradictions between participants. Flag duplicate or unresolved questions. Return JSON: ${INSIGHT_SCHEMA}`,
      },
      {
        role: "user",
        content: `Subject: ${subject}\nChunk TLDRs:\n${chunkSummaries.join("\n---\n")}\n\nFull thread:\n${formatThreadForPrompt(messages)}\n\nDuplicate questions detected: ${duplicateQuestions.join("; ") || "none"}`,
      },
    ],
  });

  const merged = JSON.parse(
    mergeRes.choices[0]?.message?.content ?? "{}",
  ) as Partial<ThreadInsight>;

  return {
    threadId,
    tldr: merged.tldr ?? "Unable to summarize thread.",
    actionItems: (merged.actionItems ?? []) as ActionItem[],
    owners: merged.owners ?? [],
    deadlines: merged.deadlines ?? [],
    contradictions: (merged.contradictions ?? []) as Contradiction[],
    unresolvedQuestions: [
      ...new Set([
        ...(merged.unresolvedQuestions ?? []),
        ...duplicateQuestions,
      ]),
    ],
    replyDrafts: merged.replyDrafts ?? [],
    historicalContext: merged.historicalContext ?? null,
  };
}

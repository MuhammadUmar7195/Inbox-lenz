import type {
  ActionItem,
  Contradiction,
  EmailMessage,
  ReplyDraft,
  ThreadInsight,
} from "@inbox-lenz/shared";
import OpenAI from "openai";
import { config } from "../config.js";
import {
  chunkMessages,
  detectDuplicateQuestions,
  formatThreadForPrompt,
} from "./email-parser.js";
import { REPLY_ENGINE_MASTER_PROMPT } from "./prompts.js";

const aiClient = config.aiApiKey
  ? new OpenAI({
      apiKey: config.aiApiKey,
      baseURL: config.aiBaseUrl,
      defaultHeaders: {
        "Accept-Encoding": "identity",
      },
      timeout: 60000,
    })
  : null;

const model = config.aiModel;

const INSIGHT_SCHEMA = `{
  "tldr": "string - 2-4 sentence thread summary",
  "actionItems": [{"description": "string", "owner": "string|null", "deadline": "string|null", "status": "open|done|blocked"}],
  "owners": ["string"],
  "deadlines": ["string"],
  "contradictions": [{"summary": "string", "messages": ["string"]}],
  "unresolvedQuestions": ["string"],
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
      {
        text: "Thanks for the update. I'll review and get back to you shortly.",
        label: "Concise",
        isBest: true,
      },
      {
        text: "Acknowledged — aligning on next steps and will follow up by EOD.",
        label: "Professional",
        isBest: false,
      },
      {
        text: "I appreciate the update! I'm looking into this now and will follow up soon.",
        label: "Friendly",
        isBest: false,
      },
    ],
    historicalContext:
      messages.length > 3
        ? "Multi-message thread; earlier messages establish ongoing discussion context."
        : null,
  };
}

async function generateReplies(
  subject: string,
  messages: EmailMessage[],
  tldr: string,
  actionItems: ActionItem[],
): Promise<ReplyDraft[]> {
  if (!aiClient) return [];

  const threadText = messages
    .map(
      (m, i) =>
        `--- Message ${i + 1} ---
From: ${m.from}${m.isFromUser ? " (YOU)" : ""}
Date: ${m.date}
Subject: ${m.subject}

${m.body}`,
    )
    .join("\n\n");

  const actionItemsText = actionItems
    .map((ai) => `- ${ai.description} (${ai.owner ?? "anyone"})`)
    .join("\n");

  try {
    const res = await aiClient.chat.completions.create({
      model: model,
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: REPLY_ENGINE_MASTER_PROMPT },
        {
          role: "user",
          content: `You are the user in this email thread. Generate 3 smart replies from YOUR side to the latest messages from others.

Subject: ${subject}
Thread TLDR: ${tldr}
Identified Action Items:
${actionItemsText}

Thread History:
${threadText}`,
        },
      ],
    });

    const raw = res.choices[0]?.message?.content ?? '{"replies": []}';
    const parsed = JSON.parse(raw);
    return (parsed.replies || []).slice(0, 3);
  } catch (error) {
    console.error("Error generating replies:", error);
    return [];
  }
}

export async function generateThreadInsight(
  threadId: string,
  subject: string,
  messages: EmailMessage[],
): Promise<ThreadInsight> {
  const duplicateQuestions = detectDuplicateQuestions(messages);
  const chunks = chunkMessages(messages);

  if (!aiClient) {
    return mockInsight(threadId, messages, duplicateQuestions);
  }

  const chunkSummaries: string[] = [];

  for (const chunk of chunks) {
    const threadText = formatThreadForPrompt(chunk);
    let raw = "{}";
    let attempts = 0;

    while (attempts < 2) {
      try {
        const res = await aiClient.chat.completions.create({
          model: model,
          temperature: 0.3,
          max_tokens: 1500,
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
        raw = res.choices[0]?.message?.content ?? "{}";
        break;
      } catch (err: any) {
        attempts++;
        console.error(`Chunk analysis attempt ${attempts} failed:`, err?.message);
        if (attempts >= 2) {
          raw = '{"tldr": "Chunk analysis failed due to AI timeout."}';
        } else {
          await new Promise((r) => setTimeout(r, 1000));
        }
      }
    }

    try {
      const parsed = JSON.parse(raw) as Partial<ThreadInsight>;
      chunkSummaries.push(parsed.tldr ?? "");
    } catch {
      chunkSummaries.push(raw.slice(0, 500));
    }
  }

  const threadContext =
    chunks.length > 1
      ? formatThreadForPrompt(messages.slice(-3))
      : formatThreadForPrompt(messages);

  const mergeRes = await aiClient.chat.completions.create({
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
        content: `Subject: ${subject}\nChunk TLDRs:\n${chunkSummaries.join("\n---\n")}\n\nRecent Thread Messages (for context):\n${threadContext}\n\nDuplicate questions detected: ${duplicateQuestions.join("; ") || "none"}`,
      },
    ],
  });

  let merged: Partial<ThreadInsight> = {};
  try {
    merged = JSON.parse(
      mergeRes.choices[0]?.message?.content ?? "{}",
    ) as Partial<ThreadInsight>;
  } catch (error) {
    console.error("Failed to parse merge insight response from LLM:", error);
    merged = {
      tldr: chunkSummaries[0] || "Unable to parse summary insight from email thread.",
      actionItems: [],
      owners: [],
      deadlines: [],
      contradictions: [],
      unresolvedQuestions: [],
      historicalContext: null,
    };
  }

  const tldr = merged.tldr ?? "Unable to summarize thread.";
  const actionItems = (merged.actionItems ?? []) as ActionItem[];

  const replies = await generateReplies(subject, messages, tldr, actionItems);

  return {
    threadId,
    tldr,
    actionItems,
    owners: merged.owners ?? [],
    deadlines: merged.deadlines ?? [],
    contradictions: (merged.contradictions ?? []) as Contradiction[],
    unresolvedQuestions: [
      ...new Set([...(merged.unresolvedQuestions ?? []), ...duplicateQuestions]),
    ],
    replyDrafts: replies,
    historicalContext: merged.historicalContext ?? null,
  };
}

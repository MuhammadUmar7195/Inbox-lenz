import { createHash } from "node:crypto";
import type { EmailMessage } from "@inbox-lenz/shared";

export function hashMessages(messages: EmailMessage[]): string {
  const payload = messages
    .map((m) => `${m.id}|${m.from}|${m.date}|${m.body}`)
    .join("\n");
  return createHash("sha256").update(payload).digest("hex");
}

/** Chunk long threads for AI context windows */
export function chunkMessages(
  messages: EmailMessage[],
  maxChunkChars = 12000,
): EmailMessage[][] {
  const chunks: EmailMessage[][] = [];
  let current: EmailMessage[] = [];
  let size = 0;

  for (const msg of messages) {
    const msgSize = msg.body.length + msg.subject.length + 200;
    if (size + msgSize > maxChunkChars && current.length > 0) {
      chunks.push(current);
      current = [];
      size = 0;
    }
    current.push(msg);
    size += msgSize;
  }

  if (current.length > 0) chunks.push(current);
  return chunks;
}

export function formatThreadForPrompt(messages: EmailMessage[]): string {
  return messages
    .map(
      (m, i) =>
        `--- Message ${i + 1} ---
From: ${m.from}
To: ${m.to.join(", ")}
Date: ${m.date}
Subject: ${m.subject}

${m.body}`,
    )
    .join("\n\n");
}

export function detectDuplicateQuestions(messages: EmailMessage[]): string[] {
  const questions = messages
    .flatMap((m) =>
      (m.body.match(/[^.!?\n]*\?/g) ?? []).map((q) => q.trim().toLowerCase()),
    )
    .filter((q) => q.length > 10);

  const seen = new Map<string, number>();
  const duplicates: string[] = [];

  for (const q of questions) {
    const count = (seen.get(q) ?? 0) + 1;
    seen.set(q, count);
    if (count === 2) duplicates.push(q);
  }

  return duplicates;
}

import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import { config } from "../config.js";
import { generateThreadInsight } from "./ai.js";
import { hashMessages } from "./email-parser.js";
import { updateThreadWithInsight } from "./thread-service.js";

const connection = new Redis(config.redisUrl, {
  maxRetriesPerRequest: null,
});

export const summaryQueue = new Queue("summary-queue", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
    removeOnComplete: {
      count: 100,
      age: 30 * 60, // keep completed jobs for 30 minutes
    },
    removeOnFail: {
      count: 1000,
      age: 24 * 3600, // keep failed jobs for 24 hours
    },
  },
});

export const summaryWorker = new Worker(
  "summary-queue",
  async (job) => {
    let { threadId, subject, messages, userId, messagesHash } = job.data;

    if (!messagesHash) {
      messagesHash = hashMessages(messages);
    }

    try {
      const insight = await generateThreadInsight(threadId, subject, messages);
      await updateThreadWithInsight(userId, threadId, insight, messagesHash);
      console.log(`[Queue] Successfully processed summary for thread ${threadId}`);
    } catch (error: any) {
      console.error(`[Queue] Failed to process thread ${threadId}:`, error);
      throw new Error(
        "Our AI service encountered an issue while reading this thread. Please try again in a moment.",
      );
    }
  },
  { connection },
);

summaryWorker.on("failed", (job, err) => {
  console.error(`[Queue] Job ${job?.id} failed: ${err.message}`);
});

import { generateThreadInsight } from "./ai.js";
import { hashMessages } from "./email-parser.js";
import { updateThreadWithInsight } from "./thread-service.js";

type JobState = "active" | "completed" | "failed" | "waiting" | "delayed";

interface InMemoryJob {
  id: string;
  data: any;
  state: JobState;
  failedReason?: string;
}

const jobsMap = new Map<string, InMemoryJob>();

async function runJob(jobId: string, data: any) {
  const { threadId, subject, messages, userId, messagesHash } = data;
  const hash = messagesHash || hashMessages(messages);

  try {
    const insight = await generateThreadInsight(threadId, subject, messages);
    await updateThreadWithInsight(userId, threadId, insight, hash);

    const job = jobsMap.get(jobId);
    if (job) {
      job.state = "completed";
    }
    console.log(`[InMemoryQueue] Successfully processed summary for thread ${threadId}`);
  } catch (error: any) {
    console.error(`[InMemoryQueue] Failed to process thread ${threadId}:`, error);
    const job = jobsMap.get(jobId);
    if (job) {
      job.state = "failed";
      job.failedReason =
        "Our AI service encountered an issue while reading this thread. Please try again in a moment.";
    }
  }
}

export const summaryQueue = {
  async add(name: string, data: any): Promise<{ id: string }> {
    const jobId = `job_${Math.random().toString(36).substring(2, 15)}`;
    jobsMap.set(jobId, {
      id: jobId,
      data,
      state: "active",
    });

    runJob(jobId, data);

    return { id: jobId };
  },

  async getJob(jobId: string) {
    const job = jobsMap.get(jobId);
    if (!job) return null;

    return {
      id: job.id,
      async getState(): Promise<JobState> {
        return job.state;
      },
      failedReason: job.failedReason,
    };
  },
};

// Stub summaryWorker to maintain compatibility and prevent import crashes
export const summaryWorker = {
  on: (event: string, callback: any) => {},
};

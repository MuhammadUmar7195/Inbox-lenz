import { createCheckout, lemonSqueezySetup } from "@lemonsqueezy/lemonsqueezy.js";
import { Router } from "express";
import { z } from "zod";
import { config as backendConfig } from "../config.js";
import type { AuthedRequest } from "../middleware/auth.js";
import { requireAuth } from "../middleware/auth.js";
import { processLimiter } from "../middleware/rate-limiter.js";
import { summaryQueue } from "../services/queue.js";
import {
  deleteUserData,
  getHistory,
  getUserProfile,
  processThread,
} from "../services/thread-service.js";
import { releaseSummarySlot } from "../services/usage.js";

const processSchema = z.object({
  threadId: z.string().min(1),
  subject: z.string(),
  provider: z.enum(["gmail", "outlook"]),
  messages: z.array(
    z.object({
      id: z.string(),
      from: z.string(),
      to: z.array(z.string()),
      subject: z.string(),
      body: z.string(),
      date: z.string(),
      isFromUser: z.boolean().optional(),
    }),
  ),
});

export const apiRouter = Router();

const PUBLIC_PATHS = ["/health"];

apiRouter.use((req, res, next) => {
  if (PUBLIC_PATHS.includes(req.path)) {
    return next();
  }
  return requireAuth(req, res, next);
});

apiRouter.get("/health", (_req, res) => {
  res.json({ ok: true, service: "inbox-lenz-api" });
});

apiRouter.get("/me", async (req: AuthedRequest, res) => {
  const profile = await getUserProfile(req.inboxUser!);
  res.json(profile);
});

apiRouter.post("/threads/process", processLimiter, async (req: AuthedRequest, res) => {
  const parsed = processSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
    return;
  }

  let slotReserved = false;

  try {
    const result = await processThread(req.inboxUser!, parsed.data);

    // If result already contains the insight (cached), return it immediately
    if (result.insight) {
      res.json(result);
      return;
    }

    slotReserved = true;

    // Otherwise, queue the job for background processing
    const job = await summaryQueue.add(`summary:${req.inboxUser!.id}`, {
      userId: req.inboxUser!.id,
      threadId: parsed.data.threadId,
      subject: parsed.data.subject,
      provider: parsed.data.provider,
      messages: parsed.data.messages,
      messagesHash: result.messagesHash,
    });

    res.json({
      ...result,
      jobId: job.id,
      status: "queued",
    });
  } catch (e) {
    if (e instanceof Error && e.message === "WEEKLY_LIMIT_REACHED") {
      res.status(429).json({
        error: "Weekly summary limit reached",
        message: "Upgrade to Pro for unlimited summaries.",
      });
      return;
    }

    if (req.inboxUser?.plan === "free" && slotReserved) {
      await releaseSummarySlot(req.inboxUser.id, req.inboxUser.plan).catch(() => {});
    }

    throw e;
  }
});

apiRouter.get("/threads/status/:jobId", async (req: AuthedRequest, res) => {
  const { jobId } = req.params;
  if (!jobId || typeof jobId !== "string") {
    res.status(400).json({ error: "Invalid jobId" });
    return;
  }
  const job = await summaryQueue.getJob(jobId, req.inboxUser!.id);

  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  const state = await job.getState();

  if (state === "completed") {
    res.json({ status: "completed" });
  } else if (state === "failed") {
    res.json({ status: "failed", error: job.failedReason });
  } else {
    res.json({ status: state });
  }
});

apiRouter.get("/history", async (req: AuthedRequest, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const history = await getHistory(req.inboxUser!.id, limit);
  res.json({ items: history });
});

apiRouter.delete("/me/data", async (req: AuthedRequest, res) => {
  await deleteUserData(req.inboxUser!.id);
  res.json({ deleted: true });
});

apiRouter.post("/checkout", async (req: AuthedRequest, res) => {
  const { variantId } = req.body;
  if (!variantId) {
    res.status(400).json({ error: "Missing variantId" });
    return;
  }

  try {
    lemonSqueezySetup({
      apiKey: backendConfig.lemonSqueezyApiKey,
      onError: (error) => console.error("Lemon Squeezy error:", error),
    });

    const checkout = await createCheckout(backendConfig.lemonSqueezyStoreId, variantId, {
      checkoutData: {
        email: req.inboxUser!.email,
        custom: {
          clerk_id: req.inboxUser!.clerkId,
        },
      },
      testMode: backendConfig.lemonSqueezyTestMode,
      productOptions: {
        redirectUrl: `${backendConfig.webUrl}/checkout/success`,
      },
    });

    if (checkout.error) {
      throw checkout.error;
    }

    const url = checkout.data?.data.attributes.url;
    if (!url) {
      throw new Error("Lemon Squeezy did not return a checkout URL");
    }

    res.json({ url });
  } catch (error: any) {
    console.error("Error creating checkout:", error);

    // Provide a more specific error message if available from Lemon Squeezy
    const message =
      error.cause?.[0]?.detail ?? error.message ?? "Failed to create checkout";
    res.status(500).json({ error: message });
  }
});

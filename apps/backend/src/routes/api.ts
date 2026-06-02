import { createCheckout, lemonSqueezySetup } from "@lemonsqueezy/lemonsqueezy.js";
import { Router } from "express";
import { z } from "zod";
import { config as backendConfig } from "../config.js";
import type { AuthedRequest } from "../middleware/auth.js";
import { requireAuth } from "../middleware/auth.js";
import { processLimiter } from "../middleware/rate-limiter.js";
import {
  deleteUserData,
  getHistory,
  getUserProfile,
  processThread,
} from "../services/thread-service.js";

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

apiRouter.get("/health", (_req, res) => {
  res.json({ ok: true, service: "inbox-lenz-api" });
});

apiRouter.get("/me", requireAuth, async (req: AuthedRequest, res) => {
  const profile = await getUserProfile(req.inboxUser!);
  res.json(profile);
});

apiRouter.post(
  "/threads/process",
  requireAuth,
  processLimiter,
  async (req: AuthedRequest, res) => {
    const parsed = processSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
      return;
    }

    try {
      const result = await processThread(req.inboxUser!, parsed.data);
      res.json(result);
    } catch (e) {
      if (e instanceof Error && e.message === "WEEKLY_LIMIT_REACHED") {
        res.status(429).json({
          error: "Weekly summary limit reached",
          message: "Upgrade to Pro for unlimited summaries.",
        });
        return;
      }
      throw e;
    }
  },
);

apiRouter.get("/history", requireAuth, async (req: AuthedRequest, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const history = await getHistory(req.inboxUser!.id, limit);
  res.json({ items: history });
});

apiRouter.delete("/me/data", requireAuth, async (req: AuthedRequest, res) => {
  await deleteUserData(req.inboxUser!.id);
  res.json({ deleted: true });
});

apiRouter.post("/checkout", requireAuth, async (req: AuthedRequest, res) => {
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

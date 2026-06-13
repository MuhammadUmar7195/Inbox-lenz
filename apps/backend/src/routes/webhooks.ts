import crypto from "crypto";
import { Router } from "express";
import { Webhook } from "svix";
import { config } from "../config.js";
import {
  deleteUserByClerkId,
  ensureUser,
  updateUserPlan,
} from "../services/thread-service.js";

export const webhooksRouter = Router();

// Clerk Webhook
webhooksRouter.post("/clerk", async (req, res) => {
  const WEBHOOK_SECRET = config.clerkWebhookSecret;

  if (!WEBHOOK_SECRET) {
    console.error("Missing CLERK_WEBHOOK_SECRET");
    res.status(500).json({ error: "Webhook secret not configured" });
    return;
  }

  // Get the headers
  const svix_id = req.headers["svix-id"] as string;
  const svix_timestamp = req.headers["svix-timestamp"] as string;
  const svix_signature = req.headers["svix-signature"] as string;

  if (!svix_id || !svix_timestamp || !svix_signature) {
    res.status(400).json({ error: "Missing svix headers" });
    return;
  }

  const payload = (req as any).rawBody
    ? (req as any).rawBody.toString("utf8")
    : JSON.stringify(req.body);

  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: any;

  try {
    evt = wh.verify(payload, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    });
  } catch (err) {
    console.error("Error verifying webhook:", (err as Error).message);
    res.status(400).json({ error: "Invalid signature" });
    return;
  }

  const { id } = evt.data;
  const eventType = evt.type;

  console.log(`Received Clerk webhook: ${eventType} (${id})`);

  try {
    if (eventType === "user.created") {
      const { email_addresses, id: clerkId } = evt.data;
      const primaryEmail = email_addresses[0]?.email_address;
      if (primaryEmail) {
        await ensureUser(clerkId, primaryEmail);
        console.log(`Synced new user: ${primaryEmail}`);
      }
    } else if (eventType === "user.deleted") {
      const { id: clerkId } = evt.data;
      await deleteUserByClerkId(clerkId);
      console.log(`Deleted user and data for Clerk ID: ${clerkId}`);
    }

    res.json({ success: true });
  } catch (error) {
    console.error(`Error processing webhook ${eventType}:`, error);
    res.status(500).json({ error: "Failed to process webhook" });
  }
});

// Lemon Squeezy Webhook
webhooksRouter.post("/lemon-squeezy", async (req: any, res) => {
  const secret = config.lemonSqueezyWebhookSecret;
  const signature = req.get("X-Signature") || "";

  if (!secret || !signature) {
    console.error("Missing Lemon Squeezy secret or signature header");
    return res.status(401).send("Unauthorized");
  }

  if (!req.rawBody) {
    return res.status(400).send("Bad Request: Missing raw body");
  }

  const hmac = crypto.createHmac("sha256", secret);
  const digest = hmac.update(req.rawBody).digest("hex");

  try {
    if (!crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature))) {
      console.error("Invalid Lemon Squeezy signature");
      return res.status(401).send("Invalid signature");
    }
  } catch (e) {
    console.error("Signature comparison failed:", e);
    return res.status(401).send("Invalid signature");
  }

  const payload = req.body;
  const eventName = payload.meta?.event_name;
  const customData = payload.meta?.custom_data;

  console.log(`Received Lemon Squeezy webhook: ${eventName}`);

  try {
    const clerkId = customData?.clerk_id;

    if (!clerkId) {
      console.warn("No clerk_id found in custom_data");
      return res.json({ success: true });
    }

    if (eventName === "subscription_created" || eventName === "subscription_updated") {
      const data = payload.data?.attributes;
      if (!data) {
        console.error("Missing data attributes in Lemon Squeezy webhook payload");
        return res.status(400).json({ error: "Invalid payload" });
      }

      const status = data.status;

      // Only upgrade if active or trialling
      if (status === "active" || status === "on_trial") {
        await updateUserPlan(
          clerkId,
          "pro",
          data.customer_id?.toString(),
          payload.data.id?.toString(),
        );
        console.log(`Upgraded user ${clerkId} to PRO`);
      } else {
        await updateUserPlan(clerkId, "free");
        console.log(`Downgraded user ${clerkId} to FREE (Status: ${status})`);
      }
    } else if (
      eventName === "subscription_cancelled" ||
      eventName === "subscription_expired"
    ) {
      await updateUserPlan(clerkId, "free");
      console.log(`User ${clerkId} subscription ended. Downgraded to FREE.`);
    }

    res.json({ success: true });
  } catch (error) {
    console.error("Error processing Lemon Squeezy webhook:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

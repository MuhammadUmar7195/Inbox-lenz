import { Router } from "express";
import { Webhook } from "svix";
import { config } from "../config.js";
import { deleteUserByClerkId, ensureUser } from "../services/thread-service.js";

export const webhooksRouter = Router();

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

  const payload = JSON.stringify(req.body);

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

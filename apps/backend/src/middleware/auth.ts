import { clerkMiddleware, getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";
import { config } from "../config.js";
import { ensureUser } from "../services/thread-service.js";
import type { users } from "../db/schema.js";

export type AuthedRequest = Request & {
  inboxUser?: typeof users.$inferSelect;
};

const clerk = config.clerkSecretKey
  ? clerkMiddleware()
  : (_req: Request, _res: Response, next: NextFunction) => next();

export { clerk };

export async function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (config.devBypassAuth) {
    req.inboxUser = await ensureUser(config.devUserId, config.devUserEmail);
    next();
    return;
  }

  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const email =
    (auth.sessionClaims?.email as string | undefined) ??
    `${auth.userId}@clerk.user`;

  req.inboxUser = await ensureUser(auth.userId, email);
  next();
}

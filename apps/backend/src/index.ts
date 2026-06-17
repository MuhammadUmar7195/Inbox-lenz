import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config.js";
import { clerk } from "./middleware/auth.js";
import { globalLimiter } from "./middleware/rate-limiter.js";
import { apiRouter } from "./routes/api.js";
import { webhooksRouter } from "./routes/webhooks.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(globalLimiter);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      const allowedOrigins = config.corsOrigin.split(",");
      const isDev = process.env.NODE_ENV !== "production";

      if (config.corsOrigin === "*") {
        if (isDev) {
          return callback(null, true);
        } else {
          return callback(null, false);
        }
      }

      if (
        allowedOrigins.includes(origin) ||
        origin.startsWith("chrome-extension://") ||
        origin === "https://mail.google.com" ||
        origin.startsWith("https://outlook.")
      ) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
  }),
);

app.use(
  "/webhooks",
  express.json({
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    },
  }),
  webhooksRouter,
);

app.use(express.json({ limit: "2mb" }));
app.use(clerk);
app.use("/api", apiRouter);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  },
);

app.listen(config.port, () => {
  console.log(`Inbox Lenz API listening on http://localhost:${config.port}`);
});

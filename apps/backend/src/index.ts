import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { clerk } from "./middleware/auth.js";
import { apiRouter } from "./routes/api.js";

const app = express();

app.use(
  cors({
    origin: config.corsOrigin === "*" ? true : config.corsOrigin.split(","),
    credentials: true,
  }),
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

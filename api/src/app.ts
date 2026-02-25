import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";
import vatRoutes from "./routes/vat.routes.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  app.use("/api/vat", vatRoutes);

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "Not found" });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && "type" in err && (err as Record<string, unknown>).type === "entity.parse.failed") {
      res.status(400).json({ error: "Invalid JSON in request body" });
      return;
    }
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

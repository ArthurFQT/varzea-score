import cookieParser from "cookie-parser";
import express from "express";
import path from "node:path";
// Augmentation de `request.user`. Import de efeito: é o que garante que ela
// valha mesmo quando o tsconfig em uso não inclui `server/types/`.
import "./types/express.js";
import { requireAdmin } from "./features/auth/authMiddleware.js";
import { authRoutes } from "./features/auth/authRoutes.js";
import { clubRoutes } from "./features/clubs/clubRoutes.js";
import { drawRoutes } from "./features/draws/drawRoutes.js";
import { eventRoutes } from "./features/events/eventRoutes.js";
import { matchRoutes } from "./features/matches/matchRoutes.js";
import { playerRoutes } from "./features/players/playerRoutes.js";
import { rosterRoutes } from "./features/players/rosterRoutes.js";
import { signupRoutes } from "./features/signups/signupRoutes.js";
import { tournamentRoutes } from "./features/tournaments/tournamentRoutes.js";
import { statsRoutes } from "./features/stats/statsRoutes.js";
import { errorHandler } from "./http/errorHandler.js";

export function createApp(options: { serveFrontend?: boolean } = {}) {
  const app = express();

  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/health", (_request, response) => {
    response.json({ ok: true });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/clubs", clubRoutes);
  app.use("/api/events", eventRoutes);
  app.use("/api/signups", signupRoutes);
  app.use("/api/players", requireAdmin, playerRoutes);
  app.use("/api/roster", rosterRoutes);
  app.use("/api/draws", drawRoutes);
  app.use("/api/matches", matchRoutes);
  app.use("/api/tournaments", tournamentRoutes);
  app.use("/api/stats", requireAdmin, statsRoutes);

  const serveFrontend = options.serveFrontend ?? process.env.NODE_ENV === "production";
  if (serveFrontend) {
    const staticDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(staticDir));
    app.use((request, response, next) => {
      if (request.method !== "GET" || request.path.startsWith("/api")) {
        next();
        return;
      }

      response.sendFile(path.join(staticDir, "index.html"));
    });
  }

  app.use(errorHandler);

  return app;
}

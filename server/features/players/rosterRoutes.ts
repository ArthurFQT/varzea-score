import { Router } from "express";
import { requireAuth } from "../auth/authMiddleware.js";
import { listRoster } from "./playerRepository.js";

export const rosterRoutes = Router();

// Visível a qualquer jogador logado: nome e posição apenas, nunca estrelas.
rosterRoutes.get("/", requireAuth, async (_request, response, next) => {
  try {
    response.json(await listRoster());
  } catch (error) {
    next(error);
  }
});

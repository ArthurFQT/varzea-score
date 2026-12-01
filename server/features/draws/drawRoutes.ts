import { Router } from "express";
import { requireAdmin } from "../auth/authMiddleware.js";
import { uuidParams } from "../../http/paramSchemas.js";
import { getDrawById, getLatestDraw, listDraws, replaceDrawTeams, saveDraw } from "./drawRepository.js";
import { replaceDrawTeamsSchema, saveDrawSchema } from "./drawSchemas.js";

export const drawRoutes = Router();

drawRoutes.get("/", async (_request, response, next) => {
  try {
    response.json(await listDraws());
  } catch (error) {
    next(error);
  }
});

drawRoutes.get("/current", async (_request, response, next) => {
  try {
    response.json(await getLatestDraw());
  } catch (error) {
    next(error);
  }
});

drawRoutes.get("/:drawEventId", async (request, response, next) => {
  try {
    const { drawEventId } = uuidParams("drawEventId").parse(request.params);
    response.json(await getDrawById(drawEventId));
  } catch (error) {
    next(error);
  }
});

drawRoutes.post("/", requireAdmin, async (request, response, next) => {
  try {
    const input = saveDrawSchema.parse(request.body);
    response.status(201).json(await saveDraw(input));
  } catch (error) {
    next(error);
  }
});

drawRoutes.put("/:drawEventId/teams", requireAdmin, async (request, response, next) => {
  try {
    const { drawEventId } = uuidParams("drawEventId").parse(request.params);
    const { teams } = replaceDrawTeamsSchema.parse(request.body);
    response.json(await replaceDrawTeams(drawEventId, teams));
  } catch (error) {
    next(error);
  }
});

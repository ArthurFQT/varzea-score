import { Router } from "express";
import { getLatestDrawBetween, removeDraw, replaceDrawTeams, saveDraw } from "./drawRepository.js";
import { drawLookupSchema, replaceDrawTeamsSchema, saveDrawSchema } from "./drawSchemas.js";

export const drawRoutes = Router();

drawRoutes.get("/current", async (request, response, next) => {
  try {
    const { start, end } = drawLookupSchema.parse(request.query);
    response.json(await getLatestDrawBetween(start, end));
  } catch (error) {
    next(error);
  }
});

drawRoutes.post("/", async (request, response, next) => {
  try {
    const input = saveDrawSchema.parse(request.body);
    response.status(201).json(await saveDraw(input));
  } catch (error) {
    next(error);
  }
});

drawRoutes.put("/:drawEventId/teams", async (request, response, next) => {
  try {
    const { teams } = replaceDrawTeamsSchema.parse(request.body);
    response.json(await replaceDrawTeams(request.params.drawEventId, teams));
  } catch (error) {
    next(error);
  }
});

drawRoutes.delete("/:drawEventId", async (request, response, next) => {
  try {
    await removeDraw(request.params.drawEventId);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

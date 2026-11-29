import { Router } from "express";
import { requireAdmin, requireAuth } from "../auth/authMiddleware.js";
import { uuidParams } from "../../http/paramSchemas.js";
import { getTournament, linkFixtureToMatch, saveTournament } from "./tournamentRepository.js";
import { linkFixtureSchema, tournamentFormatSchema } from "./tournamentSchemas.js";

export const tournamentRoutes = Router();

/** Público para quem está logado: a página do torneio precisa ler o chaveamento. */
tournamentRoutes.get("/:drawEventId", requireAuth, async (request, response, next) => {
  try {
    const { drawEventId } = uuidParams("drawEventId").parse(request.params);
    response.json(await getTournament(drawEventId));
  } catch (error) {
    next(error);
  }
});

tournamentRoutes.put("/:drawEventId", requireAdmin, async (request, response, next) => {
  try {
    const { drawEventId } = uuidParams("drawEventId").parse(request.params);
    const input = tournamentFormatSchema.parse(request.body);
    response.json(await saveTournament(drawEventId, input));
  } catch (error) {
    next(error);
  }
});

tournamentRoutes.post("/:drawEventId/fixtures", requireAdmin, async (request, response, next) => {
  try {
    const { drawEventId } = uuidParams("drawEventId").parse(request.params);
    const { fixtureId, matchId } = linkFixtureSchema.parse(request.body);
    response.json(await linkFixtureToMatch(drawEventId, fixtureId, matchId));
  } catch (error) {
    next(error);
  }
});

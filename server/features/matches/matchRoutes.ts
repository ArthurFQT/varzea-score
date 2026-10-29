import { Router } from "express";
import { requireAdmin } from "../auth/authMiddleware.js";
import { uuidParams } from "../../http/paramSchemas.js";
import { addExtraTime, addGoal, createMatch, finishMatch, getCurrentMatch, listMatchesForDraw, removeGoal, startMatch } from "./matchRepository.js";
import { addGoalSchema, createMatchSchema, currentMatchSchema, extraTimeSchema, finishMatchSchema } from "./matchSchemas.js";

export const matchRoutes = Router();

matchRoutes.get("/current", async (request, response, next) => {
  try {
    const { drawEventId } = currentMatchSchema.parse(request.query);
    response.json(await getCurrentMatch(drawEventId));
  } catch (error) {
    next(error);
  }
});

matchRoutes.get("/", async (request, response, next) => {
  try {
    const { drawEventId } = currentMatchSchema.parse(request.query);
    response.json(await listMatchesForDraw(drawEventId));
  } catch (error) {
    next(error);
  }
});

matchRoutes.post("/", requireAdmin, async (request, response, next) => {
  try {
    response.status(201).json(await createMatch(createMatchSchema.parse(request.body)));
  } catch (error) {
    next(error);
  }
});

matchRoutes.post("/:matchId/start", requireAdmin, async (request, response, next) => {
  try {
    const { matchId } = uuidParams("matchId").parse(request.params);
    response.json(await startMatch(matchId));
  } catch (error) {
    next(error);
  }
});

matchRoutes.post("/:matchId/finish", requireAdmin, async (request, response, next) => {
  try {
    const { matchId } = uuidParams("matchId").parse(request.params);
    response.json(await finishMatch(matchId, finishMatchSchema.parse(request.body ?? {})));
  } catch (error) {
    next(error);
  }
});

matchRoutes.post("/:matchId/extra-time", requireAdmin, async (request, response, next) => {
  try {
    const { matchId } = uuidParams("matchId").parse(request.params);
    const { minutes } = extraTimeSchema.parse(request.body);
    response.json(await addExtraTime(matchId, minutes));
  } catch (error) {
    next(error);
  }
});

matchRoutes.post("/:matchId/goals", requireAdmin, async (request, response, next) => {
  try {
    const { matchId } = uuidParams("matchId").parse(request.params);
    response.status(201).json(await addGoal(matchId, addGoalSchema.parse(request.body)));
  } catch (error) {
    next(error);
  }
});

matchRoutes.delete("/:matchId/goals/:goalId", requireAdmin, async (request, response, next) => {
  try {
    const { matchId, goalId } = uuidParams("matchId", "goalId").parse(request.params);
    response.json(await removeGoal(matchId, goalId));
  } catch (error) {
    next(error);
  }
});

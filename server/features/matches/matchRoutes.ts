import { Router } from "express";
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

matchRoutes.post("/", async (request, response, next) => {
  try {
    response.status(201).json(await createMatch(createMatchSchema.parse(request.body)));
  } catch (error) {
    next(error);
  }
});

matchRoutes.post("/:matchId/start", async (request, response, next) => {
  try {
    response.json(await startMatch(request.params.matchId));
  } catch (error) {
    next(error);
  }
});

matchRoutes.post("/:matchId/finish", async (request, response, next) => {
  try {
    response.json(await finishMatch(request.params.matchId, finishMatchSchema.parse(request.body ?? {})));
  } catch (error) {
    next(error);
  }
});

matchRoutes.post("/:matchId/extra-time", async (request, response, next) => {
  try {
    const { minutes } = extraTimeSchema.parse(request.body);
    response.json(await addExtraTime(request.params.matchId, minutes));
  } catch (error) {
    next(error);
  }
});

matchRoutes.post("/:matchId/goals", async (request, response, next) => {
  try {
    response.status(201).json(await addGoal(request.params.matchId, addGoalSchema.parse(request.body)));
  } catch (error) {
    next(error);
  }
});

matchRoutes.delete("/:matchId/goals/:goalId", async (request, response, next) => {
  try {
    response.json(await removeGoal(request.params.matchId, request.params.goalId));
  } catch (error) {
    next(error);
  }
});

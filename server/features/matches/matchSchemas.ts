import { z } from "zod";

export const createMatchSchema = z.object({
  drawEventId: z.string().uuid(),
  homeTeamId: z.string().uuid(),
  awayTeamId: z.string().uuid(),
  durationMinutes: z.number().int().min(1).max(120),
  goalLimit: z.number().int().min(1).max(30),
  allowPenalties: z.boolean().default(false),
});

export const finishMatchSchema = z.object({
  finishReason: z.enum(["time", "goals", "manual", "penalties", "draw_both_out"]).default("manual"),
  penaltyWinnerTeamId: z.string().uuid().nullable().optional(),
});

export const extraTimeSchema = z.object({
  minutes: z.number().int().min(1).max(30),
});

export const addGoalSchema = z.object({
  teamId: z.string().uuid(),
  playerKey: z.string().trim().min(1).max(160).nullable().optional(),
  assistPlayerKey: z.string().trim().min(1).max(160).nullable().optional(),
  minute: z.number().int().min(0).max(300).nullable().optional(),
});

export const currentMatchSchema = z.object({
  drawEventId: z.string().uuid(),
});

import { z } from "zod";
import { playerSchema } from "../players/playerSchemas.js";

const teamPlayerSchema = playerSchema.extend({
  isGoalkeeper: z.boolean().default(false),
});

export const drawTeamSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(80),
  totalStars: z.number().int().min(0),
  players: z.array(teamPlayerSchema).max(30),
});

export const saveDrawSchema = z.object({
  title: z.string().trim().min(1).max(160),
  playersPerTeam: z.number().int().min(2).max(11),
  useGoalkeepers: z.boolean(),
  teams: z.array(drawTeamSchema).min(1).max(20),
});

export const replaceDrawTeamsSchema = z.object({
  teams: z.array(drawTeamSchema).min(1).max(20),
});

export const drawLookupSchema = z.object({
  start: z.string().datetime(),
  end: z.string().datetime(),
});

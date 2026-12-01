import { z } from "zod";
import { playerSchema } from "../players/playerSchemas.js";

const teamPlayerSchema = playerSchema.extend({
  isGoalkeeper: z.boolean().default(false),
});

export const teamColorSchema = z.enum(["branco", "amarelo", "azul", "preto"]);

export const drawTeamSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(80),
  captainPlayerKey: z.string().trim().min(1).max(160).nullable().optional(),
  totalStars: z.number().int().min(0),
  color: teamColorSchema.nullable().optional(),
  /** Clube que o time representa; nulo em pelada. */
  clubId: z.string().uuid().nullable().optional(),
  players: z.array(teamPlayerSchema).max(30),
}).superRefine((team, context) => {
  if (team.captainPlayerKey && !team.players.some((player) => player.key === team.captainPlayerKey)) {
    context.addIssue({
      code: "custom",
      path: ["captainPlayerKey"],
      message: "O capitão precisa fazer parte do time.",
    });
  }
});

export const saveDrawSchema = z.object({
  title: z.string().trim().min(1).max(160),
  /** Evento dono do sorteio. Opcional: sorteio avulso segue válido, como os legados. */
  eventId: z.string().uuid().nullable().optional(),
  playersPerTeam: z.number().int().min(2).max(11),
  useGoalkeepers: z.boolean(),
  teams: z.array(drawTeamSchema).min(1).max(20),
});

export const replaceDrawTeamsSchema = z.object({
  teams: z.array(drawTeamSchema).min(1).max(20),
});

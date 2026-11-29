import { z } from "zod";

export const tournamentFormatSchema = z.object({
  /** Times na ordem escolhida; a ordem define o chaveamento. */
  teamIds: z.array(z.string().uuid()).min(3).max(8),
  legs: z.enum(["single", "double"]).default("single"),
  finalStage: z.enum(["none", "final", "semis"]).default("final"),
  groupDurationMinutes: z.number().int().min(1).max(120).default(10),
  finalDurationMinutes: z.number().int().min(1).max(120).default(20),
  goalLimit: z.number().int().min(1).max(30).default(30),
});
export type TournamentFormatInput = z.infer<typeof tournamentFormatSchema>;

export const linkFixtureSchema = z.object({
  /** Id determinístico vindo de buildTournamentFixtures: "g-1-2", "semi-1", "final". */
  fixtureId: z.string().trim().min(1).max(40),
  matchId: z.string().uuid(),
});

import { eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { tournamentFixtures, tournaments } from "../../db/schema.js";
import type { TournamentFormatInput } from "./tournamentSchemas.js";

export interface TournamentState {
  drawEventId: string;
  teamIds: string[];
  legs: "single" | "double";
  finalStage: "none" | "final" | "semis";
  groupDurationMinutes: number;
  finalDurationMinutes: number;
  goalLimit: number;
  /** fixtureId -> matchId, os jogos do chaveamento que já viraram partida. */
  fixtureMatchIds: Record<string, string>;
}

export async function getTournament(drawEventId: string): Promise<TournamentState | null> {
  const [row] = await db.select().from(tournaments).where(eq(tournaments.drawEventId, drawEventId));
  if (!row) return null;

  const links = await db
    .select()
    .from(tournamentFixtures)
    .where(eq(tournamentFixtures.drawEventId, drawEventId));

  return {
    drawEventId: row.drawEventId,
    teamIds: row.teamIds,
    legs: row.legs,
    finalStage: row.finalStage,
    groupDurationMinutes: row.groupDurationMinutes,
    finalDurationMinutes: row.finalDurationMinutes,
    goalLimit: row.goalLimit,
    fixtureMatchIds: Object.fromEntries(links.map((link) => [link.fixtureId, link.matchId])),
  };
}

/** Cria ou substitui a configuração. Os vínculos existentes ficam: trocar duração não desfaz jogo. */
export async function saveTournament(drawEventId: string, input: TournamentFormatInput) {
  await db
    .insert(tournaments)
    .values({ drawEventId, ...input })
    .onConflictDoUpdate({
      target: tournaments.drawEventId,
      set: { ...input, updatedAt: new Date() },
    });

  return getTournament(drawEventId);
}

export async function linkFixtureToMatch(drawEventId: string, fixtureId: string, matchId: string) {
  await db
    .insert(tournamentFixtures)
    .values({ drawEventId, fixtureId, matchId })
    .onConflictDoUpdate({
      target: [tournamentFixtures.drawEventId, tournamentFixtures.fixtureId],
      set: { matchId },
    });

  return getTournament(drawEventId);
}

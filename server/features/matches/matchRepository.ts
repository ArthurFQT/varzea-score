import { and, asc, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "../../db/client.js";
import { goals, matches, players, teamPlayers } from "../../db/schema.js";
import type { z } from "zod";
import type { addGoalSchema, createMatchSchema, finishMatchSchema } from "./matchSchemas.js";

type CreateMatchInput = z.infer<typeof createMatchSchema>;
type AddGoalInput = z.infer<typeof addGoalSchema>;
type FinishMatchInput = z.infer<typeof finishMatchSchema>;
const assistPlayers = alias(players, "assist_players");

async function getMatchDetails(matchId: string) {
  const [match] = await db.select().from(matches).where(eq(matches.id, matchId));
  if (!match) return null;

  const goalRows = await db
    .select({
      id: goals.id,
      matchId: goals.matchId,
      teamId: goals.teamId,
      playerKey: goals.playerKey,
      playerName: players.name,
      assistPlayerKey: goals.assistPlayerKey,
      assistPlayerName: assistPlayers.name,
      minute: goals.minute,
      createdAt: goals.createdAt,
    })
    .from(goals)
    .leftJoin(players, eq(players.key, goals.playerKey))
    .leftJoin(assistPlayers, eq(assistPlayers.key, goals.assistPlayerKey))
    .where(eq(goals.matchId, matchId))
    .orderBy(asc(goals.createdAt));

  const homeScore = goalRows.filter((goal) => goal.teamId === match.homeTeamId).length;
  const awayScore = goalRows.filter((goal) => goal.teamId === match.awayTeamId).length;

  if (match.homeScore !== homeScore || match.awayScore !== awayScore) {
    await db.update(matches).set({ homeScore, awayScore }).where(eq(matches.id, matchId));
  }

  return { ...match, homeScore, awayScore, goals: goalRows };
}

export async function createMatch(input: CreateMatchInput) {
  const [existing] = await db
    .select()
    .from(matches)
    .where(and(eq(matches.drawEventId, input.drawEventId), ne(matches.status, "finished")))
    .orderBy(desc(matches.createdAt))
    .limit(1);

  if (existing) return getMatchDetails(existing.id);

  const [match] = await db
    .insert(matches)
    .values({
      drawEventId: input.drawEventId,
      homeTeamId: input.homeTeamId,
      awayTeamId: input.awayTeamId,
      ruleLimit: input.durationMinutes,
      goalLimit: input.goalLimit,
      allowPenalties: input.allowPenalties ? 1 : 0,
    })
    .returning();
  return getMatchDetails(match.id);
}

export async function getCurrentMatch(drawEventId: string) {
  const [active] = await db
    .select()
    .from(matches)
    .where(and(eq(matches.drawEventId, drawEventId), ne(matches.status, "finished")))
    .orderBy(desc(matches.createdAt))
    .limit(1);

  if (active) return getMatchDetails(active.id);

  const [latest] = await db
    .select()
    .from(matches)
    .where(eq(matches.drawEventId, drawEventId))
    .orderBy(desc(matches.createdAt))
    .limit(1);

  return latest ? getMatchDetails(latest.id) : null;
}

export async function listMatchesForDraw(drawEventId: string) {
  const rows = await db
    .select({ id: matches.id })
    .from(matches)
    .where(eq(matches.drawEventId, drawEventId))
    .orderBy(desc(matches.createdAt));

  const detailed = await Promise.all(rows.map((row) => getMatchDetails(row.id)));
  return detailed.filter(Boolean);
}

export async function startMatch(matchId: string) {
  const [match] = await db
    .update(matches)
    .set({ status: "running", startedAt: sql`coalesce(${matches.startedAt}, now())` })
    .where(eq(matches.id, matchId))
    .returning();
  return getMatchDetails(match.id);
}

export async function finishMatch(matchId: string, input: FinishMatchInput = { finishReason: "manual" }) {
  const [match] = await db
    .update(matches)
    .set({
      status: "finished",
      finishedAt: sql`now()`,
      finishReason: input.finishReason,
      penaltyWinnerTeamId: input.penaltyWinnerTeamId || null,
    })
    .where(eq(matches.id, matchId))
    .returning();
  return getMatchDetails(match.id);
}

export async function addExtraTime(matchId: string, minutes: number) {
  const [match] = await db
    .update(matches)
    .set({ ruleLimit: sql`${matches.ruleLimit} + ${minutes}` })
    .where(eq(matches.id, matchId))
    .returning();
  return getMatchDetails(match.id);
}

export async function addGoal(matchId: string, input: AddGoalInput) {
  const [matchTeams] = await db
    .select({ homeTeamId: matches.homeTeamId, awayTeamId: matches.awayTeamId })
    .from(matches)
    .where(eq(matches.id, matchId));
  if (!matchTeams) throw Object.assign(new Error("Partida nao encontrada."), { statusCode: 404 });
  if (input.teamId !== matchTeams.homeTeamId && input.teamId !== matchTeams.awayTeamId) {
    throw Object.assign(new Error("O time selecionado nao participa desta partida."), { statusCode: 400 });
  }
  if (input.assistPlayerKey && !input.playerKey) {
    throw Object.assign(new Error("Uma assistencia exige um jogador como autor do gol."), { statusCode: 400 });
  }
  if (input.assistPlayerKey && input.assistPlayerKey === input.playerKey) {
    throw Object.assign(new Error("O autor do gol nao pode dar assistencia para si mesmo."), { statusCode: 400 });
  }

  const playerKeys = [input.playerKey, input.assistPlayerKey].filter((key): key is string => Boolean(key));
  if (playerKeys.length > 0) {
    const roster = await db
      .select({ playerKey: teamPlayers.playerKey })
      .from(teamPlayers)
      .where(and(eq(teamPlayers.teamId, input.teamId), inArray(teamPlayers.playerKey, playerKeys)));
    if (roster.length !== playerKeys.length) {
      throw Object.assign(new Error("Autor do gol e assistente precisam pertencer ao time selecionado."), { statusCode: 400 });
    }
  }

  const [goal] = await db
    .insert(goals)
    .values({
      matchId,
      teamId: input.teamId,
      playerKey: input.playerKey || null,
      assistPlayerKey: input.assistPlayerKey || null,
      minute: input.minute ?? null,
    })
    .returning();

  const match = await getMatchDetails(matchId);

  if (
    match?.status === "running" &&
    Math.max(match.homeScore, match.awayScore) >= match.goalLimit
  ) {
    return { goal, match: await finishMatch(matchId, { finishReason: "goals" }) };
  }

  return { goal, match };
}

export async function removeGoal(matchId: string, goalId: string) {
  await db.delete(goals).where(and(eq(goals.id, goalId), eq(goals.matchId, matchId)));
  return getMatchDetails(matchId);
}

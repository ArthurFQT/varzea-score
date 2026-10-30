import { and, eq, inArray, or } from "drizzle-orm";
import { db } from "../../db/client.js";
import { drawEvents, goals, matches, teamPlayers, teams } from "../../db/schema.js";

export interface PlayerHistoryEntry {
  drawEventId: string;
  title: string;
  createdAt: Date;
  teamName: string;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goals: number;
  assists: number;
}

/** Peladas/torneios que esse jogador disputou, com resultados e participações em gols. */
export async function getPlayerHistory(playerKey: string): Promise<PlayerHistoryEntry[]> {
  const teamRows = await db
    .select({
      teamId: teams.id,
      teamName: teams.name,
      drawEventId: teams.drawEventId,
      drawTitle: drawEvents.title,
      drawCreatedAt: drawEvents.createdAt,
    })
    .from(teamPlayers)
    .innerJoin(teams, eq(teamPlayers.teamId, teams.id))
    .innerJoin(drawEvents, eq(teams.drawEventId, drawEvents.id))
    .where(eq(teamPlayers.playerKey, playerKey));

  if (teamRows.length === 0) return [];

  const entriesByDrawEvent = new Map<
    string,
    PlayerHistoryEntry & { teamIds: string[] }
  >();

  for (const row of teamRows) {
    const existing = entriesByDrawEvent.get(row.drawEventId);
    if (existing) {
      existing.teamIds.push(row.teamId);
      continue;
    }
    entriesByDrawEvent.set(row.drawEventId, {
      drawEventId: row.drawEventId,
      title: row.drawTitle,
      createdAt: row.drawCreatedAt,
      teamName: row.teamName,
      teamIds: [row.teamId],
      matchesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goals: 0,
      assists: 0,
    });
  }

  const drawEventIds = [...entriesByDrawEvent.keys()];

  const matchRows = await db
    .select()
    .from(matches)
    .where(and(inArray(matches.drawEventId, drawEventIds), eq(matches.status, "finished")));

  for (const match of matchRows) {
    const entry = entriesByDrawEvent.get(match.drawEventId);
    if (!entry) continue;

    const isHome = entry.teamIds.includes(match.homeTeamId);
    const isAway = entry.teamIds.includes(match.awayTeamId);
    if (!isHome && !isAway) continue;

    entry.matchesPlayed += 1;
    const ourScore = isHome ? match.homeScore : match.awayScore;
    const theirScore = isHome ? match.awayScore : match.homeScore;
    if (ourScore > theirScore) entry.wins += 1;
    else if (ourScore < theirScore) entry.losses += 1;
    else entry.draws += 1;
  }

  const goalRows = await db
    .select({
      drawEventId: matches.drawEventId,
      playerKey: goals.playerKey,
      assistPlayerKey: goals.assistPlayerKey,
    })
    .from(goals)
    .innerJoin(matches, eq(goals.matchId, matches.id))
    .where(
      and(
        inArray(matches.drawEventId, drawEventIds),
        or(eq(goals.playerKey, playerKey), eq(goals.assistPlayerKey, playerKey))
      )
    );

  for (const goal of goalRows) {
    const entry = entriesByDrawEvent.get(goal.drawEventId);
    if (!entry) continue;
    if (goal.playerKey === playerKey) entry.goals += 1;
    if (goal.assistPlayerKey === playerKey) entry.assists += 1;
  }

  return [...entriesByDrawEvent.values()]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map(({ teamIds: _teamIds, ...entry }) => entry);
}

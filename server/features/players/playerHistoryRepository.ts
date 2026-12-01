import { and, eq, inArray, or, sql } from "drizzle-orm";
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

export interface PlayerAggregateRow {
  key: string;
  name: string;
  stars: number;
  preferredPosition: "line" | "goalkeeper";
  peladas: number;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goals: number;
  assists: number;
}

/**
 * Desempenho acumulado de todo o elenco, numa consulta só.
 *
 * `getPlayerHistory` responde por um jogador e faz três consultas; chamá-la
 * para cada um dos 38 seria uma avalanche de ida e volta. Aqui o banco agrega
 * e devolve uma linha por jogador, incluindo quem nunca jogou — que aparece
 * zerado em vez de sumir da lista.
 */
export async function listPlayerAggregates(): Promise<PlayerAggregateRow[]> {
  const rows = await db.execute<{
    key: string;
    name: string;
    stars: number;
    preferred_position: "line" | "goalkeeper";
    peladas: number;
    matches: number;
    wins: number;
    draws: number;
    losses: number;
    goals: number;
    assists: number;
  }>(sql`
    with appearances as (
      select
        tp.player_key,
        t.draw_event_id,
        m.id as match_id,
        case when t.id = m.home_team_id then m.home_score else m.away_score end as our_score,
        case when t.id = m.home_team_id then m.away_score else m.home_score end as their_score
      from team_players tp
      join teams t on t.id = tp.team_id
      join matches m
        on (m.home_team_id = t.id or m.away_team_id = t.id)
       and m.status = 'finished'
    ),
    -- Pelada conta por participação no sorteio, não por partida finalizada:
    -- é a mesma definição que getPlayerHistory usa no perfil do jogador.
    -- Contar aqui pelas partidas faria o elenco e o perfil discordarem.
    participation as (
      select tp.player_key, count(distinct t.draw_event_id)::int as peladas
      from team_players tp
      join teams t on t.id = tp.team_id
      group by tp.player_key
    ),
    results as (
      select
        player_key,
        count(distinct match_id)::int as matches,
        sum(case when our_score > their_score then 1 else 0 end)::int as wins,
        sum(case when our_score = their_score then 1 else 0 end)::int as draws,
        sum(case when our_score < their_score then 1 else 0 end)::int as losses
      from appearances
      group by player_key
    ),
    scoring as (
      select
        player_key,
        count(*) filter (where kind = 'goal')::int as goals,
        count(*) filter (where kind = 'assist')::int as assists
      from (
        select g.player_key, 'goal' as kind from goals g where g.player_key is not null
        union all
        select g.assist_player_key as player_key, 'assist' as kind from goals g where g.assist_player_key is not null
      ) events
      group by player_key
    )
    select
      p.key,
      p.name,
      p.stars,
      p.preferred_position,
      coalesce(pa.peladas, 0) as peladas,
      coalesce(r.matches, 0) as matches,
      coalesce(r.wins, 0) as wins,
      coalesce(r.draws, 0) as draws,
      coalesce(r.losses, 0) as losses,
      coalesce(s.goals, 0) as goals,
      coalesce(s.assists, 0) as assists
    from players p
    left join participation pa on pa.player_key = p.key
    left join results r on r.player_key = p.key
    left join scoring s on s.player_key = p.key
    where p.in_player_database = true
    order by p.name
  `);

  return rows.rows.map((row) => ({
    key: row.key,
    name: row.name,
    stars: row.stars,
    preferredPosition: row.preferred_position,
    peladas: row.peladas,
    matches: row.matches,
    wins: row.wins,
    draws: row.draws,
    losses: row.losses,
    goals: row.goals,
    assists: row.assists,
  }));
}

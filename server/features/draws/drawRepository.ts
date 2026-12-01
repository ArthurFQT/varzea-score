import { eq, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { drawEvents, players, teamPlayers, teams } from "../../db/schema.js";
import type { z } from "zod";
import type { drawTeamSchema, saveDrawSchema } from "./drawSchemas.js";

type SaveDrawInput = z.infer<typeof saveDrawSchema>;
type DrawTeamInput = z.infer<typeof drawTeamSchema>;

interface SavedTeamPlayerRow extends Record<string, unknown> {
  draw_title: string;
  players_per_team: number;
  use_goalkeepers: number;
  created_at: string;
  team_id: string;
  team_name: string;
  captain_player_key: string | null;
  total_stars: number;
  team_order: number;
  team_color: string | null;
  team_club_id: string | null;
  player_key: string | null;
  player_name: string | null;
  player_stars: 1 | 2 | 3 | 4 | 5 | null;
  player_order: number | null;
  is_goalkeeper: number | null;
}

export async function saveDraw(input: SaveDrawInput) {
  const [draw] = await db
    .insert(drawEvents)
    .values({
      title: input.title,
      eventId: input.eventId ?? null,
      playersPerTeam: input.playersPerTeam,
      useGoalkeepers: input.useGoalkeepers ? 1 : 0,
    })
    .returning();

  return saveTeamsForDraw(draw.id, input.teams);
}

export async function replaceDrawTeams(drawEventId: string, inputTeams: DrawTeamInput[]) {
  const existingMatches = await db.execute<{ count: string }>(sql`
    select count(*)::text as count
    from matches
    where draw_event_id = ${drawEventId}
  `);

  const hasMatches = Number(existingMatches.rows[0]?.count || 0) > 0;

  if (!hasMatches) {
    await db.delete(teams).where(eq(teams.drawEventId, drawEventId));
    return saveTeamsForDraw(drawEventId, inputTeams);
  }

  return updateTeamsForDraw(drawEventId, inputTeams);
}

export async function listDraws(limit = 60) {
  const rows = await db.execute<{ id: string; title: string; created_at: string }>(sql`
    select id, title, created_at
    from draw_events
    order by created_at desc
    limit ${limit}
  `);

  return rows.rows.map((row) => ({
    drawEventId: row.id,
    title: row.title,
    createdAt: row.created_at,
  }));
}

/**
 * Sorteio que a aplicação retoma quando nenhum evento foi escolhido.
 *
 * Havia aqui um `where created_at >= now() - interval '48 hours'`. Ele não
 * apagava nada — decidia só o que a tela abria sozinha —, mas tornava
 * invisível qualquer sorteio mais velho que dois dias, inclusive o de um
 * torneio marcado para semanas à frente. O recorte certo é o evento, via
 * `getCurrentDrawIdForEvent`; aqui ficou apenas o fallback de quem ainda não
 * escolheu um, e os sorteios legados, que nasceram sem evento.
 */
export async function getLatestDraw(options: DrawDetailOptions) {
  const drawRows = await db.execute<{ id: string }>(sql`
    select id
    from draw_events
    order by created_at desc
    limit 1
  `);
  const drawEventId = drawRows.rows[0]?.id;
  if (!drawEventId) return null;

  return getDrawDetailById(drawEventId, options);
}

export async function getDrawById(drawEventId: string, options: DrawDetailOptions) {
  return getDrawDetailById(drawEventId, options);
}

/**
 * Quem pode ver a nota dos jogadores no sorteio.
 *
 * A estrela é dado de organizador: o app a esconde do elenco, do perfil e da
 * etapa de cadastro ("nunca estrelas", em três rotas). Mas `/api/draws` é
 * pública de propósito — é ela que alimenta `/resultados` sem login —, e o
 * payload vinha com `p.stars` de cada jogador e o `total_stars` de cada time.
 * A tela não desenhava nada disso, então nada aparecia errado; bastava um
 * `curl /api/draws/current` para ler a nota de todo mundo.
 *
 * Fechar a rota não serve: ela precisa continuar aberta. Zerar o campo para
 * todos também não — o admin carrega um sorteio salvo direto no editor de
 * times, e `toPayloadTeam` manda essas notas de volta no próximo salvamento
 * (`stars: player.stars ?? 1`), que num payload sem nota rebaixaria o elenco
 * inteiro para uma estrela. Então o recorte é por papel.
 *
 * Mantém a chave presente, com `stars: null` e `totalStars: 0`, em vez de
 * omitir: `RatedPlayer.stars` já é `Stars | null` no front, e o contrato
 * segue total para quem consome os dois recortes.
 */
interface DrawDetailOptions {
  /** Só admin recebe as notas; ver a nota do comentário acima. */
  includeRatings: boolean;
}

async function getDrawDetailById(drawEventId: string, { includeRatings }: DrawDetailOptions) {
  const rows = await db.execute<SavedTeamPlayerRow>(sql`
    select
      d.title as draw_title,
      d.players_per_team,
      d.use_goalkeepers,
      d.created_at,
      t.id as team_id,
      t.name as team_name,
      t.captain_player_key,
      t.total_stars,
      t.sort_order as team_order,
      t.color as team_color,
      t.club_id as team_club_id,
      p.key as player_key,
      p.name as player_name,
      p.stars as player_stars,
      tp.sort_order as player_order,
      tp.is_goalkeeper
    from teams t
    join draw_events d on d.id = t.draw_event_id
    left join team_players tp on tp.team_id = t.id
    left join players p on p.key = tp.player_key
    where t.draw_event_id = ${drawEventId}
    order by t.sort_order asc, tp.is_goalkeeper asc, tp.sort_order asc
  `);

  if (rows.rows.length === 0) return null;

  const teamMap = new Map<string, {
    id: string;
    name: string;
    captainPlayerKey: string | null;
    totalStars: number;
    order: number;
    color: string | null;
    clubId: string | null;
    players: unknown[];
    goalkeeper: unknown | null;
  }>();

  rows.rows.forEach((row) => {
    if (!teamMap.has(row.team_id)) {
      teamMap.set(row.team_id, {
        id: row.team_id,
        name: row.team_name,
        captainPlayerKey: row.captain_player_key,
        totalStars: includeRatings ? row.total_stars : 0,
        order: row.team_order,
        color: row.team_color,
        clubId: row.team_club_id,
        players: [],
        goalkeeper: null,
      });
    }

    if (!row.player_key || !row.player_name || !row.player_stars) return;

    const player = {
      id: row.player_key,
      key: row.player_key,
      name: row.player_name,
      stars: includeRatings ? row.player_stars : null,
      isPago: true,
      hasCheck: true,
      include: true,
      raw: row.player_name,
    };
    const team = teamMap.get(row.team_id);
    if (!team) return;

    if (row.is_goalkeeper) {
      team.goalkeeper = player;
    } else {
      team.players.push(player);
    }
  });

  return {
    drawEventId,
    title: rows.rows[0]?.draw_title || "",
    playersPerTeam: rows.rows[0]?.players_per_team || 5,
    useGoalkeepers: Boolean(rows.rows[0]?.use_goalkeepers),
    createdAt: rows.rows[0]?.created_at,
    teams: [...teamMap.values()]
      .sort((a, b) => a.order - b.order)
      .map(({ order: _order, ...team }) => team),
  };
}

async function saveTeamsForDraw(drawEventId: string, inputTeams: DrawTeamInput[]) {
  await upsertDrawPlayers(inputTeams);

  const insertedTeams = await db
    .insert(teams)
    .values(
      inputTeams.map((team, teamIndex) => ({
        drawEventId,
        name: team.name,
        captainPlayerKey: team.captainPlayerKey || null,
        totalStars: team.totalStars,
        sortOrder: teamIndex,
        color: team.color || null,
        clubId: team.clubId ?? null,
      }))
    )
    .returning();

  const teamBySortOrder = new Map(insertedTeams.map((team) => [team.sortOrder, team]));

  const playerRows = inputTeams.flatMap((team, teamIndex) => {
    const savedTeam = teamBySortOrder.get(teamIndex)!;
    return team.players.map((player, playerIndex) => ({
      teamId: savedTeam.id,
      playerKey: player.key,
      sortOrder: playerIndex,
      isGoalkeeper: player.isGoalkeeper ? 1 : 0,
    }));
  });

  if (playerRows.length > 0) {
    await db.insert(teamPlayers).values(playerRows);
  }

  const savedTeams = inputTeams.map((team, teamIndex) => {
    const savedTeam = teamBySortOrder.get(teamIndex)!;
    return {
      id: savedTeam.id,
      name: savedTeam.name,
      captainPlayerKey: savedTeam.captainPlayerKey,
      totalStars: savedTeam.totalStars,
      color: savedTeam.color,
      clubId: savedTeam.clubId ?? null,
      players: team.players,
    };
  });

  return { drawEventId, teams: savedTeams };
}

async function upsertDrawPlayers(inputTeams: DrawTeamInput[]) {
  const uniquePlayers = new Map<string, { key: string; name: string; stars: 1 | 2 | 3 | 4 | 5 }>();

  inputTeams.forEach((team) => {
    team.players.forEach((player) => {
      uniquePlayers.set(player.key, { key: player.key, name: player.name, stars: player.stars });
    });
  });

  if (uniquePlayers.size === 0) return;

  await db
    .insert(players)
    .values([...uniquePlayers.values()])
    .onConflictDoUpdate({
      target: players.key,
      set: {
        name: sql`excluded.name`,
        stars: sql`excluded.stars`,
        updatedAt: sql`now()`,
      },
    });
}

async function updateTeamsForDraw(drawEventId: string, inputTeams: DrawTeamInput[]) {
  await upsertDrawPlayers(inputTeams);

  const existingTeams = await db
    .select({
      id: teams.id,
      sortOrder: teams.sortOrder,
      color: teams.color,
      clubId: teams.clubId,
    })
    .from(teams)
    .where(eq(teams.drawEventId, drawEventId));

  const teamById = new Map(existingTeams.map((team) => [team.id, team]));
  const teamByOrder = new Map(existingTeams.map((team) => [team.sortOrder, team]));

  // Em sequência, não em Promise.all: as gravações disputam a mesma restrição
  // de (sorteio, ordem), e em paralelo uma derruba a outra por conflito.
  const savedTeams: (Pick<
    typeof teams.$inferSelect,
    "id" | "name" | "captainPlayerKey" | "totalStars" | "color" | "clubId"
  > & { players: DrawTeamInput["players"] })[] = [];
  for (const [teamIndex, team] of inputTeams.entries()) {
    const existingTeam = team.id ? teamById.get(team.id) : teamByOrder.get(teamIndex);
    const values = {
      drawEventId,
      name: team.name,
      captainPlayerKey: team.captainPlayerKey || null,
      totalStars: team.totalStars,
      sortOrder: teamIndex,
      color: team.color || null,
      clubId: team.clubId ?? null,
    };

    // Upsert pela posição no sorteio. Antes era "procura, senão insere", e
    // entre procurar e inserir cabia uma segunda chamada fazendo o mesmo —
    // foi assim que um sorteio de 4 times virou 8.
    const [savedTeam] = existingTeam
      ? await db.update(teams).set(values).where(eq(teams.id, existingTeam.id)).returning()
      : await db
          .insert(teams)
          .values(values)
          .onConflictDoUpdate({ target: [teams.drawEventId, teams.sortOrder], set: values })
          .returning();

    await db.delete(teamPlayers).where(eq(teamPlayers.teamId, savedTeam.id));

    const rows = team.players.map((player, playerIndex) => ({
      teamId: savedTeam.id,
      playerKey: player.key,
      sortOrder: playerIndex,
      isGoalkeeper: player.isGoalkeeper ? 1 : 0,
    }));
    if (rows.length > 0) await db.insert(teamPlayers).values(rows);

    savedTeams.push({
      id: savedTeam.id,
      name: savedTeam.name,
      captainPlayerKey: savedTeam.captainPlayerKey,
      totalStars: savedTeam.totalStars,
      color: savedTeam.color,
      clubId: savedTeam.clubId ?? null,
      players: team.players,
    });
  }

  return { drawEventId, teams: savedTeams };
}

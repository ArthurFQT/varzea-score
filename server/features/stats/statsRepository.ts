import { sql } from "drizzle-orm";
import { db } from "../../db/client.js";

export async function getStats(start: string, end: string) {
  const matchRows = await db.execute<{ total_matches: string }>(sql`
    select count(*)::text as total_matches
    from matches
    where created_at >= ${start}::timestamptz
      and created_at < ${end}::timestamptz
  `);
  // Gol sem autor não entra na artilharia. Ele existe (conta no placar, e o
  // histórico da partida o mostra como "Sem artilheiro"), mas agrupado aqui
  // virava uma linha própria no ranking — e, como a ordem é por contagem,
  // num dia de gols lançados sem autor essa linha liderava a artilharia.
  // A consulta de assistências já filtrava; esta não, e era a assimetria.
  const scorerRows = await db.execute<{ player_key: string; player_name: string | null; goals: string }>(sql`
    select g.player_key, p.name as player_name, count(*)::text as goals
    from goals g
    left join players p on p.key = g.player_key
    join matches m on m.id = g.match_id
    where g.player_key is not null
      and m.created_at >= ${start}::timestamptz
      and m.created_at < ${end}::timestamptz
    group by g.player_key, p.name
    order by count(*) desc, coalesce(p.name, g.player_key) asc
  `);
  const assistRows = await db.execute<{ player_key: string; player_name: string; assists: string }>(sql`
    select g.assist_player_key as player_key, p.name as player_name, count(*)::text as assists
    from goals g
    join matches m on m.id = g.match_id
    join players p on p.key = g.assist_player_key
    where g.assist_player_key is not null
      and m.created_at >= ${start}::timestamptz
      and m.created_at < ${end}::timestamptz
    group by g.assist_player_key, p.name
    order by count(*) desc, p.name asc
  `);

  return {
    start,
    end,
    totalMatches: Number(matchRows.rows[0]?.total_matches || 0),
    scorers: scorerRows.rows.map((row) => ({
      playerKey: row.player_key,
      // `removePlayer` só esconde a linha, então o nome sempre existe; a
      // chave fica como rede, e não mais "Sem artilheiro", que agora seria
      // mentira — gol sem autor não chega até aqui.
      name: row.player_name || row.player_key,
      goals: Number(row.goals),
    })),
    assists: assistRows.rows.map((row) => ({
      playerKey: row.player_key,
      name: row.player_name,
      assists: Number(row.assists),
    })),
  };
}

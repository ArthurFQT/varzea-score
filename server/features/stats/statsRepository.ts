import { sql } from "drizzle-orm";
import { db } from "../../db/client.js";

export async function getStats(start: string, end: string) {
  const matchRows = await db.execute<{ total_matches: string }>(sql`
    select count(*)::text as total_matches
    from matches
    where created_at >= ${start}::timestamptz
      and created_at < ${end}::timestamptz
  `);
  const scorerRows = await db.execute<{ player_key: string | null; player_name: string | null; goals: string }>(sql`
    select g.player_key, p.name as player_name, count(*)::text as goals
    from goals g
    left join players p on p.key = g.player_key
    join matches m on m.id = g.match_id
    where m.created_at >= ${start}::timestamptz
      and m.created_at < ${end}::timestamptz
    group by g.player_key, p.name
    order by count(*) desc, coalesce(p.name, 'Sem artilheiro') asc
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
      name: row.player_name || "Sem artilheiro",
      goals: Number(row.goals),
    })),
    assists: assistRows.rows.map((row) => ({
      playerKey: row.player_key,
      name: row.player_name,
      assists: Number(row.assists),
    })),
  };
}

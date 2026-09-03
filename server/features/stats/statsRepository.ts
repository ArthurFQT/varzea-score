import { sql } from "drizzle-orm";
import { db } from "../../db/client.js";

export async function getStats(period: "day" | "month", start: string, end: string) {
  const matchRows = await db.execute<{ total_matches: string; finished_matches: string }>(sql`
    select
      count(*)::text as total_matches,
      count(*) filter (where status = 'finished')::text as finished_matches
    from matches
    where created_at >= ${start}::timestamptz
      and created_at < ${end}::timestamptz
  `);
  const scorerRows = await db.execute<{ player_key: string | null; player_name: string | null; goals: string }>(sql`
    select g.player_key, p.name as player_name, count(*)::text as goals
    from goals g
    left join players p on p.key = g.player_key
    where g.created_at >= ${start}::timestamptz
      and g.created_at < ${end}::timestamptz
    group by g.player_key, p.name
    order by count(*) desc, coalesce(p.name, 'Sem artilheiro') asc
  `);

  return {
    period,
    totalMatches: Number(matchRows.rows[0]?.total_matches || 0),
    finishedMatches: Number(matchRows.rows[0]?.finished_matches || 0),
    scorers: scorerRows.rows.map((row) => ({
      playerKey: row.player_key,
      name: row.player_name || "Sem artilheiro",
      goals: Number(row.goals),
    })),
  };
}

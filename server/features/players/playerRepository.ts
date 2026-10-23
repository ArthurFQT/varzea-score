import { asc, eq, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { players } from "../../db/schema.js";

export interface PlayerDto {
  key: string;
  name: string;
  stars: 1 | 2 | 3 | 4 | 5;
}

export async function listPlayers() {
  const rows = await db
    .select()
    .from(players)
    .where(eq(players.inPlayerDatabase, true))
    .orderBy(asc(players.name));
  return Object.fromEntries(rows.map((row) => [row.key, { name: row.name, stars: row.stars }]));
}

export async function upsertPlayers(records: PlayerDto[]) {
  if (records.length === 0) return;

  await db
    .insert(players)
    .values(records)
    .onConflictDoUpdate({
      target: players.key,
      set: {
        name: sql`excluded.name`,
        stars: sql`excluded.stars`,
        inPlayerDatabase: true,
        updatedAt: sql`now()`,
      },
    });
}

export async function updatePlayerStars(key: string, stars: PlayerDto["stars"]) {
  const [updated] = await db
    .update(players)
    .set({ stars, updatedAt: sql`now()` })
    .where(eq(players.key, key))
    .returning({ key: players.key });

  return Boolean(updated);
}

// Soft-delete: players stay referenced by past teams/goals, so they're hidden rather than removed.
export async function removePlayer(key: string) {
  const [hiddenPlayer] = await db
    .update(players)
    .set({ inPlayerDatabase: false, updatedAt: sql`now()` })
    .where(eq(players.key, key))
    .returning({ key: players.key });

  return Boolean(hiddenPlayer);
}

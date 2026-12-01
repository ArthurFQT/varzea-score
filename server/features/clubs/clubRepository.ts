import { asc, eq, inArray } from "drizzle-orm";
import { db } from "../../db/client.js";
import { clubPlayers, clubs, players } from "../../db/schema.js";
import type { CreateClubInput, UpdateClubInput } from "./clubSchemas.js";

export async function listClubs() {
  return db.select().from(clubs).orderBy(asc(clubs.name));
}

export async function getClubById(id: string) {
  const [club] = await db.select().from(clubs).where(eq(clubs.id, id));
  return club ?? null;
}

export async function createClub(input: CreateClubInput) {
  const [club] = await db
    .insert(clubs)
    .values({
      name: input.name,
      shortName: input.shortName ?? null,
      crest: input.crest ?? null,
      primaryColor: input.primaryColor ?? null,
      secondaryColor: input.secondaryColor ?? null,
    })
    .returning();
  return club;
}

export async function updateClub(id: string, patch: UpdateClubInput) {
  const [club] = await db
    .update(clubs)
    .set({
      ...(patch.name !== undefined && { name: patch.name }),
      ...(patch.shortName !== undefined && { shortName: patch.shortName }),
      ...(patch.crest !== undefined && { crest: patch.crest }),
      ...(patch.primaryColor !== undefined && { primaryColor: patch.primaryColor }),
      ...(patch.secondaryColor !== undefined && { secondaryColor: patch.secondaryColor }),
      updatedAt: new Date(),
    })
    .where(eq(clubs.id, id))
    .returning();
  return club ?? null;
}

export interface ClubPlayer {
  key: string;
  name: string;
  preferredPosition: "line" | "goalkeeper";
}

/** Plantel do clube, na ordem definida pelo admin. */
export async function listClubPlayers(clubId: string): Promise<ClubPlayer[]> {
  const rows = await db
    .select({
      key: players.key,
      name: players.name,
      preferredPosition: players.preferredPosition,
      sortOrder: clubPlayers.sortOrder,
    })
    .from(clubPlayers)
    .innerJoin(players, eq(players.key, clubPlayers.playerKey))
    .where(eq(clubPlayers.clubId, clubId))
    .orderBy(asc(clubPlayers.sortOrder));

  return rows.map(({ sortOrder: _sortOrder, ...player }) => player);
}

/**
 * Substitui o plantel inteiro.
 *
 * Trocar o elenco não mexe em nada já jogado: `team_players` guarda quem
 * entrou em campo naquele sorteio, e é tabela separada de propósito.
 */
export async function replaceClubPlayers(clubId: string, playerKeys: string[]): Promise<ClubPlayer[]> {
  await db.delete(clubPlayers).where(eq(clubPlayers.clubId, clubId));

  if (playerKeys.length > 0) {
    // Só chaves que existem no banco de jogadores; o resto é descartado em
    // silêncio, porque a lista vem da própria tela e um sumiço aqui seria ruído.
    const existing = await db.select({ key: players.key }).from(players).where(inArray(players.key, playerKeys));
    const valid = new Set(existing.map((row) => row.key));
    const rows = playerKeys
      .filter((key) => valid.has(key))
      .map((playerKey, index) => ({ clubId, playerKey, sortOrder: index }));

    if (rows.length > 0) await db.insert(clubPlayers).values(rows);
  }

  return listClubPlayers(clubId);
}

/**
 * Apagar clube não apaga histórico: `teams.club_id` é `on delete set null`,
 * então as escalações e os placares daquele time continuam de pé, só sem a
 * identidade visual.
 */
export async function deleteClub(id: string) {
  const [club] = await db.delete(clubs).where(eq(clubs.id, id)).returning({ id: clubs.id });
  return club ?? null;
}

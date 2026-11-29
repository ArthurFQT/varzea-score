import { asc, eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { clubs } from "../../db/schema.js";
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

/**
 * Apagar clube não apaga histórico: `teams.club_id` é `on delete set null`,
 * então as escalações e os placares daquele time continuam de pé, só sem a
 * identidade visual.
 */
export async function deleteClub(id: string) {
  const [club] = await db.delete(clubs).where(eq(clubs.id, id)).returning({ id: clubs.id });
  return club ?? null;
}

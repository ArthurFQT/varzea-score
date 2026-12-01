import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { players } from "../../db/schema.js";

export interface PlayerDto {
  key: string;
  name: string;
  stars: 1 | 2 | 3 | 4 | 5;
  preferredPosition?: "line" | "goalkeeper";
}

export async function listPlayers() {
  const rows = await db
    .select()
    .from(players)
    .where(eq(players.inPlayerDatabase, true))
    .orderBy(asc(players.name));
  return Object.fromEntries(
    rows.map((row) => [row.key, { name: row.name, stars: row.stars, preferredPosition: row.preferredPosition }])
  );
}

/**
 * Grava jogadores em lote.
 *
 * A posição só é sobrescrita quando o payload de fato a informa. Antes o
 * UPDATE aplicava `excluded.preferred_position` sempre, e como `savePlayers`
 * manda só chave, nome e nota, confirmar as notas de um sorteio zerava a
 * posição de todo mundo para "line" — apagando em silêncio quem era goleiro,
 * que é o que alimenta o elenco, o seletor do cadastro e o plantel do clube.
 *
 * Por isso os dois lotes: a cláusula do ON CONFLICT vale para a instrução
 * inteira, então quem traz posição e quem não traz não podem ir juntos.
 */
export async function upsertPlayers(records: PlayerDto[]) {
  if (records.length === 0) return;

  const comPosicao = records.filter((record) => record.preferredPosition !== undefined);
  const semPosicao = records.filter((record) => record.preferredPosition === undefined);

  if (comPosicao.length > 0) {
    await db
      .insert(players)
      .values(comPosicao)
      .onConflictDoUpdate({
        target: players.key,
        set: {
          name: sql`excluded.name`,
          stars: sql`excluded.stars`,
          preferredPosition: sql`excluded.preferred_position`,
          inPlayerDatabase: true,
          updatedAt: sql`now()`,
        },
      });
  }

  if (semPosicao.length > 0) {
    await db
      .insert(players)
      .values(semPosicao)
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
}

export async function updatePlayerStars(key: string, stars: PlayerDto["stars"]) {
  const [updated] = await db
    .update(players)
    .set({ stars, updatedAt: sql`now()` })
    .where(eq(players.key, key))
    .returning({ key: players.key });

  return Boolean(updated);
}

export async function updatePlayerPosition(key: string, preferredPosition: "line" | "goalkeeper") {
  const [updated] = await db
    .update(players)
    .set({ preferredPosition, updatedAt: sql`now()` })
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

/** Jogadores do banco ainda não vinculados a nenhuma conta, para a etapa de "sou eu" no cadastro. Nunca inclui estrelas. */
export async function listClaimablePlayers() {
  const rows = await db
    .select({ key: players.key, name: players.name, preferredPosition: players.preferredPosition })
    .from(players)
    .where(and(eq(players.inPlayerDatabase, true), isNull(players.userId)))
    .orderBy(asc(players.name));
  return rows;
}

export async function getPlayerByKey(key: string) {
  const [row] = await db.select().from(players).where(eq(players.key, key));
  return row ?? null;
}

export async function getPlayerByUserId(userId: string) {
  const [row] = await db.select().from(players).where(eq(players.userId, userId));
  return row ?? null;
}

/** Elenco visível a qualquer jogador logado: nome e posição apenas, nunca estrelas. */
export async function listRoster() {
  const rows = await db
    .select({ key: players.key, name: players.name, preferredPosition: players.preferredPosition })
    .from(players)
    .where(eq(players.inPlayerDatabase, true))
    .orderBy(asc(players.name));
  return rows;
}

/** Vincula um perfil preexistente à conta recém-criada, só se ainda estiver livre. */
export async function claimPlayer(key: string, userId: string) {
  const [claimed] = await db
    .update(players)
    .set({ userId, updatedAt: sql`now()` })
    .where(and(eq(players.key, key), isNull(players.userId)))
    .returning();

  return claimed ?? null;
}

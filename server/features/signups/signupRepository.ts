import { and, asc, count, desc, eq, isNull } from "drizzle-orm";
import { db } from "../../db/client.js";
import { events, players, signups, users } from "../../db/schema.js";
import { canAdminAddParticipant } from "../events/eventLifecycle.pure.js";
import { updateEventStatus } from "../events/eventRepository.js";

export interface OpenSignupWindowOptions {
  lineLimit?: number | null;
  goalkeeperLimit?: number | null;
  eventType?: "pelada" | "tournament";
  scheduledAt?: Date | null;
  formatNotes?: string | null;
}

export async function openSignupWindow(title: string, createdByUserId: string, options: OpenSignupWindowOptions = {}) {
  // Antes isto fechava TODA lista aberta do sistema. Com agenda, vários
  // eventos podem estar com inscrição aberta ao mesmo tempo — e abrir uma
  // lista aqui colocava todos os outros em andamento, carimbando startedAt em
  // evento que ninguém tocou. Abrir uma lista nova não decide nada sobre as
  // outras; quem encerra inscrição de um evento é o botão daquele evento.
  const [window] = await db
    .insert(events)
    .values({
      title,
      createdByUserId,
      status: "signups_open",
      lineLimit: options.lineLimit ?? null,
      goalkeeperLimit: options.goalkeeperLimit ?? null,
      eventType: options.eventType ?? "pelada",
      scheduledAt: options.scheduledAt ?? null,
      formatNotes: options.formatNotes ?? null,
    })
    .returning();
  return window;
}

export async function updateSignupWindowDetails(
  windowId: string,
  details: { title?: string; eventType?: "pelada" | "tournament"; scheduledAt?: Date | null; formatNotes?: string | null }
) {
  const patch: Record<string, unknown> = {};
  if (details.title !== undefined) patch.title = details.title;
  if (details.eventType !== undefined) patch.eventType = details.eventType;
  if (details.scheduledAt !== undefined) patch.scheduledAt = details.scheduledAt;
  if (details.formatNotes !== undefined) patch.formatNotes = details.formatNotes;

  if (Object.keys(patch).length === 0) {
    const [current] = await db.select().from(events).where(eq(events.id, windowId));
    return current ?? null;
  }

  const [window] = await db.update(events).set(patch).where(eq(events.id, windowId)).returning();

  return window ?? null;
}

/**
 * Encerra a inscrição: o evento passa a `in_progress`.
 *
 * Delega para `updateEventStatus` em vez de escrever o status na mão. O
 * UPDATE cru daqui não lia o status atual, então aceitava qualquer origem —
 * inclusive `finished` e `cancelled`, que são terminais. Um evento cancelado
 * voltava a andar, o `startedAt` original era sobrescrito e a linha ficava
 * `in_progress` com `finishedAt` preenchido, que é de onde o painel infere o
 * que aconteceu. Basta a tela de um admin estar velha — o outro já encerrou o
 * evento — para o botão "encerrar inscrições" ressuscitar o que acabou.
 *
 * Agora a origem inválida vira `InvalidTransitionError` (409) e `scheduled ->
 * in_progress` segue valendo, que é a pelada tocada só pela lista do WhatsApp.
 */
export async function closeSignupWindow(id: string) {
  return updateEventStatus(id, "in_progress");
}

export async function getOpenSignupWindow() {
  const [window] = await db
    .select()
    .from(events)
    .where(eq(events.status, "signups_open"))
    .orderBy(desc(events.createdAt))
    .limit(1);

  return window ?? null;
}

/**
 * Lista de um evento específico, aberta ou não.
 *
 * `getOpenSignupWindow` responde "qual é a lista aberta", que era a pergunta
 * certa quando só podia existir uma. Com agenda, a pergunta passou a ser
 * "qual é a lista deste evento" — senão o admin entra no evento A e vê a
 * lista do B.
 */
export async function getSignupWindowById(eventId: string) {
  const [window] = await db.select().from(events).where(eq(events.id, eventId));
  return window ?? null;
}

/** Conta vagas confirmadas e na espera por posição (linha/goleiro) para uma lista. */
export async function getWindowCounts(windowId: string) {
  const rows = await db
    .select({ wantsGoalkeeper: signups.wantsGoalkeeper, status: signups.status, total: count() })
    .from(signups)
    .where(and(eq(signups.signupWindowId, windowId), isNull(signups.withdrawnAt)))
    .groupBy(signups.wantsGoalkeeper, signups.status);

  const counts = { lineConfirmed: 0, lineWaiting: 0, goalkeeperConfirmed: 0, goalkeeperWaiting: 0 };
  for (const row of rows) {
    const key = row.wantsGoalkeeper
      ? row.status === "confirmed"
        ? "goalkeeperConfirmed"
        : "goalkeeperWaiting"
      : row.status === "confirmed"
        ? "lineConfirmed"
        : "lineWaiting";
    counts[key] = row.total;
  }
  return counts;
}

/** Promove o primeiro da espera de uma posição (linha ou goleiro) para confirmado. */
async function promoteNextFromWaitlist(windowId: string, wantsGoalkeeper: boolean) {
  const [next] = await db
    .select()
    .from(signups)
    .where(
      and(
        eq(signups.signupWindowId, windowId),
        eq(signups.wantsGoalkeeper, wantsGoalkeeper),
        eq(signups.status, "waiting"),
        isNull(signups.withdrawnAt)
      )
    )
    .orderBy(asc(signups.confirmedAt))
    .limit(1);

  if (!next) return null;

  const [promoted] = await db.update(signups).set({ status: "confirmed" }).where(eq(signups.id, next.id)).returning();
  return promoted ?? null;
}

async function countConfirmed(windowId: string, wantsGoalkeeper: boolean, excludeUserId?: string) {
  const conditions = [
    eq(signups.signupWindowId, windowId),
    eq(signups.wantsGoalkeeper, wantsGoalkeeper),
    eq(signups.status, "confirmed"),
    isNull(signups.withdrawnAt),
  ];

  const rows = await db
    .select({ userId: signups.userId })
    .from(signups)
    .where(and(...conditions));

  return excludeUserId ? rows.filter((row) => row.userId !== excludeUserId).length : rows.length;
}

/** Libera vagas da espera até preencher o limite atual (chamado quando o admin aumenta o limite). */
async function fillVacancies(windowId: string, wantsGoalkeeper: boolean, limit: number | null) {
  const [{ total: waitingCount }] = await db
    .select({ total: count() })
    .from(signups)
    .where(
      and(
        eq(signups.signupWindowId, windowId),
        eq(signups.wantsGoalkeeper, wantsGoalkeeper),
        eq(signups.status, "waiting"),
        isNull(signups.withdrawnAt)
      )
    );

  let confirmedCount = limit === null ? 0 : await countConfirmed(windowId, wantsGoalkeeper);

  for (let i = 0; i < waitingCount; i += 1) {
    if (limit !== null && confirmedCount >= limit) break;
    const promoted = await promoteNextFromWaitlist(windowId, wantsGoalkeeper);
    if (!promoted) break;
    confirmedCount += 1;
  }
}

export async function updateSignupWindowLimits(
  windowId: string,
  lineLimit: number | null | undefined,
  goalkeeperLimit: number | null | undefined
) {
  const [window] = await db
    .update(events)
    .set({
      ...(lineLimit !== undefined ? { lineLimit } : {}),
      ...(goalkeeperLimit !== undefined ? { goalkeeperLimit } : {}),
    })
    .where(eq(events.id, windowId))
    .returning();

  if (!window) return null;

  if (lineLimit !== undefined) await fillVacancies(windowId, false, window.lineLimit);
  if (goalkeeperLimit !== undefined) await fillVacancies(windowId, true, window.goalkeeperLimit);

  return window;
}

export async function upsertSignup(windowId: string, userId: string, wantsGoalkeeper: boolean) {
  const [window] = await db.select().from(events).where(eq(events.id, windowId));
  if (!window || window.status !== "signups_open") {
    throw Object.assign(new Error("Signup window is not open"), { statusCode: 409 });
  }

  const [existing] = await db
    .select()
    .from(signups)
    .where(and(eq(signups.signupWindowId, windowId), eq(signups.userId, userId)));

  const previousConfirmedRole =
    existing && !existing.withdrawnAt && existing.status === "confirmed" ? existing.wantsGoalkeeper : null;

  const limit = wantsGoalkeeper ? window.goalkeeperLimit : window.lineLimit;
  const confirmedAhead = await countConfirmed(windowId, wantsGoalkeeper, userId);
  const status = limit === null || confirmedAhead < limit ? "confirmed" : "waiting";

  const [signup] = await db
    .insert(signups)
    .values({ signupWindowId: windowId, userId, wantsGoalkeeper, status })
    .onConflictDoUpdate({
      target: [signups.signupWindowId, signups.userId],
      set: { wantsGoalkeeper, status, withdrawnAt: null, confirmedAt: new Date() },
    })
    .returning();

  // Trocou de posição (linha <-> goleiro) e liberou uma vaga confirmada na posição anterior.
  if (previousConfirmedRole !== null && previousConfirmedRole !== wantsGoalkeeper) {
    await promoteNextFromWaitlist(windowId, previousConfirmedRole);
  }

  return signup;
}

/**
 * Adiciona alguém na mão, sem conta: o caso de quem confirmou pelo WhatsApp.
 *
 * Entra pela mesma porta das demais inscrições — inclusive o limite de vagas
 * e a fila de espera —, porque uma lista com duas regras diferentes conforme
 * a origem seria pior do que não ter lista.
 */
export async function addGuestSignup(windowId: string, guestName: string, wantsGoalkeeper: boolean) {
  const [window] = await db.select().from(events).where(eq(events.id, windowId));
  if (!window || !canAdminAddParticipant(window.status)) {
    throw Object.assign(new Error("Event no longer accepts participants"), { statusCode: 409 });
  }

  const limit = wantsGoalkeeper ? window.goalkeeperLimit : window.lineLimit;
  const confirmedAhead = await countConfirmed(windowId, wantsGoalkeeper);
  const status = limit !== null && confirmedAhead >= limit ? "waiting" : "confirmed";

  const [signup] = await db
    .insert(signups)
    .values({ signupWindowId: windowId, userId: null, guestName, wantsGoalkeeper, status })
    .returning();

  return signup;
}

export async function withdrawSignup(windowId: string, userId: string) {
  const [existing] = await db
    .select()
    .from(signups)
    .where(and(eq(signups.signupWindowId, windowId), eq(signups.userId, userId), isNull(signups.withdrawnAt)));

  if (!existing) return null;

  const [signup] = await db
    .update(signups)
    .set({ withdrawnAt: new Date() })
    .where(eq(signups.id, existing.id))
    .returning();

  if (existing.status === "confirmed") {
    await promoteNextFromWaitlist(windowId, existing.wantsGoalkeeper);
  }

  return signup ?? null;
}

/**
 * Remove uma inscrição de vez, pelo admin.
 *
 * Difere de `withdrawSignup`, que é o próprio jogador desistindo e deixa
 * rastro em `withdrawnAt`. Aqui a linha sai, porque é correção de lista: o
 * admin adicionou errado ou a pessoa nunca deveria estar ali. Se quem saiu
 * estava confirmado, o primeiro da fila sobe, como em qualquer vaga que abre.
 */
export async function removeSignup(signupId: string) {
  const [existing] = await db.select().from(signups).where(eq(signups.id, signupId));
  if (!existing) throw Object.assign(new Error("Signup not found"), { statusCode: 404 });

  await db.delete(signups).where(eq(signups.id, signupId));

  if (existing.status === "confirmed" && !existing.withdrawnAt) {
    await promoteNextFromWaitlist(existing.signupWindowId, existing.wantsGoalkeeper);
  }
}

export async function getMySignup(windowId: string, userId: string) {
  const [signup] = await db
    .select()
    .from(signups)
    .where(and(eq(signups.signupWindowId, windowId), eq(signups.userId, userId), isNull(signups.withdrawnAt)));

  if (!signup) return null;
  if (signup.status !== "waiting") return { ...signup, waitlistPosition: null };

  // Posição entre os jogadores na espera da mesma posição, ordenado por quem confirmou primeiro.
  const waitingSameRole = await db
    .select({ id: signups.id, confirmedAt: signups.confirmedAt })
    .from(signups)
    .where(
      and(
        eq(signups.signupWindowId, windowId),
        eq(signups.wantsGoalkeeper, signup.wantsGoalkeeper),
        eq(signups.status, "waiting"),
        isNull(signups.withdrawnAt)
      )
    )
    .orderBy(asc(signups.confirmedAt));

  const position = waitingSameRole.findIndex((row) => row.id === signup.id) + 1;

  return { ...signup, waitlistPosition: position > 0 ? position : null };
}

export async function listSignupsForWindow(windowId: string) {
  const rows = await db
    .select({
      signupId: signups.id,
      userId: signups.userId,
      userName: users.name,
      guestName: signups.guestName,
      wantsGoalkeeper: signups.wantsGoalkeeper,
      status: signups.status,
      confirmedAt: signups.confirmedAt,
      linkedPlayerKey: signups.playerKey,
      linkedPlayerName: players.name,
    })
    .from(signups)
    .leftJoin(users, eq(signups.userId, users.id))
    .leftJoin(players, eq(signups.playerKey, players.key))
    .where(and(eq(signups.signupWindowId, windowId), isNull(signups.withdrawnAt)))
    .orderBy(signups.confirmedAt);

  return rows;
}

export async function linkSignupToPlayer(signupId: string, playerKey: string | null) {
  const [existingSignup] = await db.select().from(signups).where(eq(signups.id, signupId));
  if (!existingSignup) {
    throw Object.assign(new Error("Signup not found"), { statusCode: 404 });
  }

  if (playerKey) {
    const [targetPlayer] = await db.select().from(players).where(eq(players.key, playerKey));
    if (!targetPlayer) {
      throw Object.assign(new Error("Player not found"), { statusCode: 404 });
    }
    if (targetPlayer.userId && targetPlayer.userId !== existingSignup.userId) {
      throw Object.assign(new Error("Player already linked to another account"), { statusCode: 409 });
    }
  }

  const { userId } = existingSignup;

  // Release the previous link first so a different player can't collide with players_user_id_unique below.
  // Convidado não tem conta, então não há vínculo de perfil para soltar nem criar:
  // a inscrição dele aponta para o jogador, e o jogador segue sem dono.
  if (userId && existingSignup.playerKey && existingSignup.playerKey !== playerKey) {
    await db
      .update(players)
      .set({ userId: null })
      .where(and(eq(players.key, existingSignup.playerKey), eq(players.userId, userId)));
  }

  const [signup] = await db.update(signups).set({ playerKey }).where(eq(signups.id, signupId)).returning();

  if (userId && playerKey) {
    await db
      .update(players)
      .set({ userId })
      .where(and(eq(players.key, playerKey), isNull(players.userId)));
  }

  return signup;
}

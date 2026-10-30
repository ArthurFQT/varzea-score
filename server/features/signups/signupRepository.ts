import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../../db/client.js";
import { players, signupWindows, signups, users } from "../../db/schema.js";

export interface OpenSignupWindowOptions {
  eventType?: "pelada" | "tournament";
  scheduledAt?: Date | null;
  formatNotes?: string | null;
}

export async function openSignupWindow(
  title: string,
  createdByUserId: string,
  options: OpenSignupWindowOptions = {}
) {
  await db
    .update(signupWindows)
    .set({ status: "closed", closedAt: new Date() })
    .where(eq(signupWindows.status, "open"));

  const [window] = await db
    .insert(signupWindows)
    .values({
      title,
      createdByUserId,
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
    const [current] = await db.select().from(signupWindows).where(eq(signupWindows.id, windowId));
    return current ?? null;
  }

  const [window] = await db.update(signupWindows).set(patch).where(eq(signupWindows.id, windowId)).returning();

  return window ?? null;
}

export async function closeSignupWindow(id: string) {
  const [window] = await db
    .update(signupWindows)
    .set({ status: "closed", closedAt: new Date() })
    .where(eq(signupWindows.id, id))
    .returning();

  return window ?? null;
}

export async function getOpenSignupWindow() {
  const [window] = await db
    .select()
    .from(signupWindows)
    .where(eq(signupWindows.status, "open"))
    .orderBy(desc(signupWindows.createdAt))
    .limit(1);

  return window ?? null;
}

export async function upsertSignup(windowId: string, userId: string, wantsGoalkeeper: boolean) {
  const [window] = await db.select().from(signupWindows).where(eq(signupWindows.id, windowId));
  if (!window || window.status !== "open") {
    throw Object.assign(new Error("Signup window is not open"), { statusCode: 409 });
  }

  const [signup] = await db
    .insert(signups)
    .values({ signupWindowId: windowId, userId, wantsGoalkeeper })
    .onConflictDoUpdate({
      target: [signups.signupWindowId, signups.userId],
      set: { wantsGoalkeeper, withdrawnAt: null, confirmedAt: new Date() },
    })
    .returning();

  return signup;
}

export async function withdrawSignup(windowId: string, userId: string) {
  const [signup] = await db
    .update(signups)
    .set({ withdrawnAt: new Date() })
    .where(and(eq(signups.signupWindowId, windowId), eq(signups.userId, userId)))
    .returning();

  return signup ?? null;
}

export async function getMySignup(windowId: string, userId: string) {
  const [signup] = await db
    .select()
    .from(signups)
    .where(and(eq(signups.signupWindowId, windowId), eq(signups.userId, userId), isNull(signups.withdrawnAt)));

  return signup ?? null;
}

export async function listSignupsForWindow(windowId: string) {
  const rows = await db
    .select({
      signupId: signups.id,
      userId: signups.userId,
      userName: users.name,
      wantsGoalkeeper: signups.wantsGoalkeeper,
      confirmedAt: signups.confirmedAt,
      linkedPlayerKey: signups.playerKey,
      linkedPlayerName: players.name,
    })
    .from(signups)
    .innerJoin(users, eq(signups.userId, users.id))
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

  // Release the previous link first so a different player can't collide with players_user_id_unique below.
  if (existingSignup.playerKey && existingSignup.playerKey !== playerKey) {
    await db
      .update(players)
      .set({ userId: null })
      .where(and(eq(players.key, existingSignup.playerKey), eq(players.userId, existingSignup.userId)));
  }

  const [signup] = await db.update(signups).set({ playerKey }).where(eq(signups.id, signupId)).returning();

  if (playerKey) {
    await db
      .update(players)
      .set({ userId: existingSignup.userId })
      .where(and(eq(players.key, playerKey), isNull(players.userId)));
  }

  return signup;
}

import { Router } from "express";
import { uuidParams } from "../../http/paramSchemas.js";
import { loginSchema, registerSchema, updateRoleSchema } from "./authSchemas.js";
import { createUser, findUserByEmail, findUserById, listUsers, updateUserRole, verifyPassword } from "./authRepository.js";
import { getPlayerByUserId, listClaimablePlayers } from "../players/playerRepository.js";
import { getPlayerHistory } from "../players/playerHistoryRepository.js";
import {
  SESSION_COOKIE,
  clearSessionCookie,
  requireAdmin,
  requireAuth,
  setSessionCookie,
  signSession,
  verifySession,
} from "./authMiddleware.js";

export const authRoutes = Router();

// Público (usado na etapa de cadastro, antes de existir sessão). Nunca inclui estrelas.
authRoutes.get("/claimable-players", async (_request, response, next) => {
  try {
    response.json(await listClaimablePlayers());
  } catch (error) {
    next(error);
  }
});

authRoutes.post("/register", async (request, response, next) => {
  try {
    const input = registerSchema.parse(request.body);

    const existing = await findUserByEmail(input.email);
    if (existing) {
      response.status(409).json({ error: "E-mail already registered" });
      return;
    }

    const user = await createUser(input);
    setSessionCookie(response, signSession(user));
    response.status(201).json(user);
  } catch (error) {
    next(error);
  }
});

authRoutes.post("/login", async (request, response, next) => {
  try {
    const input = loginSchema.parse(request.body);
    const userRow = await findUserByEmail(input.email);

    if (!userRow || !(await verifyPassword(userRow, input.password))) {
      response.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const user = { id: userRow.id, email: userRow.email, name: userRow.name, role: userRow.role };
    setSessionCookie(response, signSession(user));
    response.json(user);
  } catch (error) {
    next(error);
  }
});

authRoutes.post("/logout", (_request, response) => {
  clearSessionCookie(response);
  response.status(204).end();
});

authRoutes.get("/me", async (request, response, next) => {
  try {
    const token = request.cookies?.[SESSION_COOKIE];
    if (!token) {
      response.json({ user: null });
      return;
    }

    const session = verifySession(token);
    if (!session) {
      response.json({ user: null });
      return;
    }

    const userRow = await findUserById(session.sub);
    if (!userRow) {
      response.json({ user: null });
      return;
    }

    response.json({ user: { id: userRow.id, email: userRow.email, name: userRow.name, role: userRow.role } });
  } catch (error) {
    next(error);
  }
});

// Perfil do jogador vinculado à conta logada: nome e posição apenas, nunca estrelas.
authRoutes.get("/me/player", requireAuth, async (request, response, next) => {
  try {
    const player = await getPlayerByUserId(request.user!.id);
    response.json(
      player ? { key: player.key, name: player.name, preferredPosition: player.preferredPosition } : null
    );
  } catch (error) {
    next(error);
  }
});

authRoutes.get("/me/history", requireAuth, async (request, response, next) => {
  try {
    const player = await getPlayerByUserId(request.user!.id);
    if (!player) {
      response.json({ entries: [], summary: { peladas: 0, matches: 0, wins: 0, draws: 0, losses: 0, goals: 0, assists: 0 } });
      return;
    }

    const entries = await getPlayerHistory(player.key);
    const summary = entries.reduce(
      (total, entry) => ({
        peladas: total.peladas + 1,
        matches: total.matches + entry.matchesPlayed,
        wins: total.wins + entry.wins,
        draws: total.draws + entry.draws,
        losses: total.losses + entry.losses,
        goals: total.goals + entry.goals,
        assists: total.assists + entry.assists,
      }),
      { peladas: 0, matches: 0, wins: 0, draws: 0, losses: 0, goals: 0, assists: 0 }
    );

    response.json({ entries, summary });
  } catch (error) {
    next(error);
  }
});

authRoutes.get("/users", requireAdmin, async (_request, response, next) => {
  try {
    response.json(await listUsers());
  } catch (error) {
    next(error);
  }
});

authRoutes.patch("/users/:id/role", requireAdmin, async (request, response, next) => {
  try {
    const { id } = uuidParams("id").parse(request.params);
    const { role } = updateRoleSchema.parse(request.body);
    response.json(await updateUserRole(id, role));
  } catch (error) {
    next(error);
  }
});

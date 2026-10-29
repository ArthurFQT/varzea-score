import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { requireJwtSecret } from "../../config/env.js";
import { findUserById } from "./authRepository.js";
import type { PublicUser, UserRole } from "./authSchemas.js";

export const SESSION_COOKIE = "vz_session";
const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

interface SessionPayload {
  sub: string;
  role: UserRole;
}

export function signSession(user: Pick<PublicUser, "id" | "role">) {
  const payload: SessionPayload = { sub: user.id, role: user.role };
  return jwt.sign(payload, requireJwtSecret(), { expiresIn: "30d" });
}

export function verifySession(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, requireJwtSecret()) as SessionPayload;
  } catch {
    return null;
  }
}

export function setSessionCookie(response: Response, token: string) {
  response.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_MS,
  });
}

export function clearSessionCookie(response: Response) {
  response.clearCookie(SESSION_COOKIE);
}

export function requireAuth(request: Request, _response: Response, next: NextFunction) {
  const token = request.cookies?.[SESSION_COOKIE];
  const session = typeof token === "string" ? verifySession(token) : null;

  if (!session) {
    next(Object.assign(new Error("Not authenticated"), { statusCode: 401 }));
    return;
  }

  request.user = { id: session.sub, role: session.role };
  next();
}

export function requireAdmin(request: Request, response: Response, next: NextFunction) {
  requireAuth(request, response, async (error?: unknown) => {
    if (error) {
      next(error);
      return;
    }

    try {
      // Re-check against the DB rather than trusting the role baked into the (up to 30-day-old) JWT,
      // so a demoted admin loses access immediately instead of on their next login.
      const currentUser = request.user && (await findUserById(request.user.id));
      if (!currentUser || currentUser.role !== "admin") {
        next(Object.assign(new Error("Admin access required"), { statusCode: 403 }));
        return;
      }

      request.user!.role = currentUser.role;
      next();
    } catch (lookupError) {
      next(lookupError);
    }
  });
}

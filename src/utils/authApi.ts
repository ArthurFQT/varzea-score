import type { ClaimablePlayer, MyPlayerProfile, PlayerHistoryResponse } from "../types/player";
import { apiRequest } from "./apiClient";

export type UserRole = "admin" | "player";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export function getClaimablePlayers() {
  return apiRequest<ClaimablePlayer[]>("/auth/claimable-players");
}

export function register(email: string, password: string, name: string | null, playerKey: string | null) {
  return apiRequest<AuthUser>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, name, playerKey }),
  });
}

export function login(email: string, password: string) {
  return apiRequest<AuthUser>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logout() {
  return apiRequest<void>("/auth/logout", { method: "POST" });
}

export async function getMe() {
  const { user } = await apiRequest<{ user: AuthUser | null }>("/auth/me");
  return user;
}

export function getMyPlayerProfile() {
  return apiRequest<MyPlayerProfile | null>("/auth/me/player");
}

export function getMyPlayerHistory() {
  return apiRequest<PlayerHistoryResponse>("/auth/me/history");
}

export function listUsers() {
  return apiRequest<AuthUser[]>("/auth/users");
}

export function updateUserRole(id: string, role: UserRole) {
  return apiRequest<AuthUser>(`/auth/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

import type { Club, ClubInput } from "../types/club";
import { apiRequest } from "./apiClient";

export function listClubs(): Promise<Club[]> {
  return apiRequest<Club[]>("/clubs");
}

export function createClub(input: ClubInput): Promise<Club> {
  return apiRequest<Club>("/clubs", { method: "POST", body: JSON.stringify(input) });
}

export function updateClub(id: string, input: Partial<ClubInput>): Promise<Club> {
  return apiRequest<Club>(`/clubs/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteClub(id: string): Promise<void> {
  return apiRequest<void>(`/clubs/${id}`, { method: "DELETE" });
}

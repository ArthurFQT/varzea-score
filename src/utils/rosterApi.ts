import type { RosterPlayer } from "../types/player";
import { apiRequest } from "./apiClient";

export function getRoster() {
  return apiRequest<RosterPlayer[]>("/roster");
}

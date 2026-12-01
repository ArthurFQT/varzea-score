import type { TournamentFormat } from "./tournament";
import { apiRequest } from "./apiClient";

export interface TournamentState {
  drawEventId: string;
  teamIds: string[];
  legs: "single" | "double";
  finalStage: "none" | "final" | "semis";
  groupDurationMinutes: number;
  finalDurationMinutes: number;
  goalLimit: number;
  fixtureMatchIds: Record<string, string>;
}

export interface TournamentFormatInput {
  teamIds: string[];
  legs: "single" | "double";
  finalStage: "none" | "final" | "semis";
  groupDurationMinutes: number;
  finalDurationMinutes: number;
  goalLimit: number;
}

export function getTournament(drawEventId: string): Promise<TournamentState | null> {
  return apiRequest<TournamentState | null>(`/tournaments/${drawEventId}`);
}

export function saveTournament(drawEventId: string, input: TournamentFormatInput): Promise<TournamentState> {
  return apiRequest<TournamentState>(`/tournaments/${drawEventId}`, { method: "PUT", body: JSON.stringify(input) });
}

export function linkFixture(drawEventId: string, fixtureId: string, matchId: string): Promise<TournamentState> {
  return apiRequest<TournamentState>(`/tournaments/${drawEventId}/fixtures`, {
    method: "POST",
    body: JSON.stringify({ fixtureId, matchId }),
  });
}

/** Converte o estado guardado para o formato que `buildTournamentFixtures` espera. */
export function toFormat(state: Pick<TournamentState, "legs" | "finalStage" | "groupDurationMinutes" | "finalDurationMinutes">): TournamentFormat {
  return {
    legs: state.legs === "double" ? 2 : 1,
    finalStage: state.finalStage,
    groupDurationMinutes: state.groupDurationMinutes,
    finalDurationMinutes: state.finalDurationMinutes,
  };
}

import type { MatchRecord, StatsSummary } from "../types/player";
import { apiRequest } from "./apiClient";

export function createMatch(input: {
  drawEventId: string;
  homeTeamId: string;
  awayTeamId: string;
  durationMinutes: number;
  goalLimit: number;
  allowPenalties: boolean;
}): Promise<MatchRecord> {
  return apiRequest<MatchRecord>("/matches", { method: "POST", body: JSON.stringify(input) });
}

export function loadCurrentMatch(drawEventId: string): Promise<MatchRecord | null> {
  const params = new URLSearchParams({ drawEventId });
  return apiRequest<MatchRecord | null>(`/matches/current?${params.toString()}`);
}

export function loadMatches(drawEventId: string): Promise<MatchRecord[]> {
  const params = new URLSearchParams({ drawEventId });
  return apiRequest<MatchRecord[]>(`/matches?${params.toString()}`);
}

export function startMatch(matchId: string): Promise<MatchRecord> {
  return apiRequest<MatchRecord>(`/matches/${matchId}/start`, { method: "POST" });
}

export function finishMatch(
  matchId: string,
  input: {
    finishReason?: "time" | "goals" | "manual" | "penalties" | "draw_both_out";
    penaltyWinnerTeamId?: string | null;
  } = {}
): Promise<MatchRecord> {
  return apiRequest<MatchRecord>(`/matches/${matchId}/finish`, { method: "POST", body: JSON.stringify(input) });
}

export function addExtraTime(matchId: string, minutes: number): Promise<MatchRecord> {
  return apiRequest<MatchRecord>(`/matches/${matchId}/extra-time`, {
    method: "POST",
    body: JSON.stringify({ minutes }),
  });
}

export function addGoal(input: {
  matchId: string;
  teamId: string;
  playerKey: string | null;
  assistPlayerKey: string | null;
  minute: number | null;
}): Promise<{ match: MatchRecord }> {
  return apiRequest<{ match: MatchRecord }>(`/matches/${input.matchId}/goals`, {
    method: "POST",
    body: JSON.stringify({
      teamId: input.teamId,
      playerKey: input.playerKey,
      assistPlayerKey: input.assistPlayerKey,
      minute: input.minute,
    }),
  });
}

export function removeGoal(matchId: string, goalId: string): Promise<MatchRecord> {
  return apiRequest<MatchRecord>(`/matches/${matchId}/goals/${goalId}`, { method: "DELETE" });
}

export function loadStats(startDate: string, endDate: string): Promise<StatsSummary> {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  end.setDate(end.getDate() + 1);
  const params = new URLSearchParams({ start: start.toISOString(), end: end.toISOString() });
  return apiRequest<StatsSummary>(`/stats?${params.toString()}`);
}

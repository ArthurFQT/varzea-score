import type { DrawSummary, RatedPlayer, SavedDraw, Team } from "../types/player";
import { apiRequest } from "./apiClient";
import { defaultTeamName } from "./teamColors";

function toPayloadTeam(team: Team, index: number) {
  const players: (RatedPlayer & { isGoalkeeper: boolean })[] = team.players.map((player) => ({
    ...player,
    stars: player.stars ?? 1,
    isGoalkeeper: false,
  }));

  if (team.goalkeeper) {
    players.push({ ...team.goalkeeper, stars: team.goalkeeper.stars ?? 1, isGoalkeeper: true });
  }

  return {
    id: team.id,
    name: team.name || defaultTeamName(team.color, index),
    captainPlayerKey: team.captainPlayerKey || null,
    totalStars: team.totalStars,
    color: team.color ?? null,
    clubId: team.clubId ?? null,
    players,
  };
}

function fromSavedDraw(saved: SavedDraw, currentTeams: Team[]): SavedDraw {
  return {
    drawEventId: saved.drawEventId,
    teams: saved.teams.map((savedTeam, index) => ({
      ...currentTeams[index],
      id: savedTeam.id,
      name: savedTeam.name,
      captainPlayerKey: savedTeam.captainPlayerKey ?? null,
      color: savedTeam.color ?? currentTeams[index]?.color ?? null,
    })),
  };
}

export async function saveDraw(params: {
  title: string;
  /** Evento dono do sorteio. Nulo gera sorteio avulso, como os legados. */
  eventId?: string | null;
  playersPerTeam: number;
  useGoalkeepers: boolean;
  teams: Team[];
}): Promise<SavedDraw> {
  const saved = await apiRequest<SavedDraw>("/draws", {
    method: "POST",
    body: JSON.stringify({
      title: params.title,
      eventId: params.eventId ?? null,
      playersPerTeam: params.playersPerTeam,
      useGoalkeepers: params.useGoalkeepers,
      teams: params.teams.map(toPayloadTeam),
    }),
  });

  return fromSavedDraw(saved, params.teams);
}

export async function replaceDrawTeams(drawEventId: string, teams: Team[]): Promise<SavedDraw> {
  const saved = await apiRequest<SavedDraw>(`/draws/${drawEventId}/teams`, {
    method: "PUT",
    body: JSON.stringify({ teams: teams.map(toPayloadTeam) }),
  });

  return fromSavedDraw(saved, teams);
}

export function loadCurrentDraw(): Promise<SavedDraw | null> {
  return apiRequest<SavedDraw | null>("/draws/current");
}

export function loadDraw(drawEventId: string): Promise<SavedDraw | null> {
  return apiRequest<SavedDraw | null>(`/draws/${drawEventId}`);
}

export function listDraws(): Promise<DrawSummary[]> {
  return apiRequest<DrawSummary[]>("/draws");
}

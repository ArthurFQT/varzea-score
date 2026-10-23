import type { MatchRecord, Team } from "../types/player";

export function getWinnerTeamId(match: MatchRecord) {
  if (match.penaltyWinnerTeamId) return match.penaltyWinnerTeamId;
  if (match.homeScore > match.awayScore) return match.homeTeamId;
  if (match.awayScore > match.homeScore) return match.awayTeamId;
  return null;
}

function getMatchFinishedTime(match: MatchRecord) {
  return match.finishedAt ? new Date(match.finishedAt).getTime() : 0;
}

export function getNextWaitingTeams(teams: Team[], matches: MatchRecord[], excludedTeamIds: string[], count: number) {
  const excluded = new Set(excludedTeamIds);
  const lastPlayedByTeam = new Map<string, number>();

  matches.forEach((match) => {
    const playedAt = getMatchFinishedTime(match) || (match.startedAt ? new Date(match.startedAt).getTime() : 0);
    [match.homeTeamId, match.awayTeamId].forEach((teamId) => {
      lastPlayedByTeam.set(teamId, Math.max(lastPlayedByTeam.get(teamId) || 0, playedAt));
    });
  });

  return teams
    .filter((team) => team.id && !excluded.has(team.id))
    .map((team, index) => ({ team, index, lastPlayedAt: lastPlayedByTeam.get(team.id || "") || 0 }))
    .sort((a, b) => a.lastPlayedAt - b.lastPlayedAt || a.index - b.index)
    .slice(0, count)
    .map((entry) => entry.team);
}

import type { GoalRecord, MatchRecord, Team } from "../types/player";

export interface DayStanding {
  team: Team;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
}

export interface DayLeaderboardEntry {
  key: string;
  name: string;
  value: number;
}

export function calculateDayStandings(teams: Team[], matches: MatchRecord[]): DayStanding[] {
  const standings = teams.map<DayStanding>((team) => ({
    team,
    matchesPlayed: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
  }));
  const standingById = new Map(standings.map((standing) => [standing.team.id || "", standing]));

  matches
    .filter((match) => match.status === "finished")
    .forEach((match) => {
      const home = standingById.get(match.homeTeamId);
      const away = standingById.get(match.awayTeamId);
      if (!home || !away) return;

      home.matchesPlayed += 1;
      away.matchesPlayed += 1;
      home.goalsFor += match.homeScore;
      home.goalsAgainst += match.awayScore;
      away.goalsFor += match.awayScore;
      away.goalsAgainst += match.homeScore;

      if (match.homeScore > match.awayScore) {
        home.wins += 1;
        away.losses += 1;
      } else if (match.awayScore > match.homeScore) {
        away.wins += 1;
        home.losses += 1;
      } else {
        home.draws += 1;
        away.draws += 1;
      }
    });

  return standings
    .filter((standing) => standing.matchesPlayed > 0)
    .map((standing) => ({ ...standing, goalDifference: standing.goalsFor - standing.goalsAgainst }))
    .sort((a, b) => b.wins - a.wins || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor);
}

export function calculateDayScorers(matches: MatchRecord[]): DayLeaderboardEntry[] {
  return aggregateGoals(matches, (goal) => (goal.playerKey ? { key: goal.playerKey, name: goal.playerName || "" } : null));
}

export function calculateDayAssists(matches: MatchRecord[]): DayLeaderboardEntry[] {
  return aggregateGoals(matches, (goal) =>
    goal.assistPlayerKey ? { key: goal.assistPlayerKey, name: goal.assistPlayerName || "" } : null
  );
}

function aggregateGoals(
  matches: MatchRecord[],
  pickPlayer: (goal: GoalRecord) => { key: string; name: string } | null
): DayLeaderboardEntry[] {
  const counts = new Map<string, DayLeaderboardEntry>();

  matches.forEach((match) => {
    (match.goals || []).forEach((goal) => {
      const player = pickPlayer(goal);
      if (!player) return;

      const existing = counts.get(player.key);
      if (existing) {
        existing.value += 1;
      } else {
        counts.set(player.key, { key: player.key, name: player.name, value: 1 });
      }
    });
  });

  return [...counts.values()].sort((a, b) => b.value - a.value);
}

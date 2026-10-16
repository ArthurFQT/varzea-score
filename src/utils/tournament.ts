import type { MatchRecord, Team } from "../types/player";

export interface TournamentFixture {
  id: string;
  label: string;
  homeTeamId: string;
  awayTeamId: string;
  durationMinutes: number;
  isFinal: boolean;
}

export interface TournamentStanding {
  team: Team;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  goalDifference: number;
  position: number;
}

export function buildTournamentFixtures(teamIds: string[], durationMinutes = 10, finalDurationMinutes = 20): TournamentFixture[] {
  if (teamIds.length !== 4) return [];

  const [a, b, c, d] = teamIds;
  return [
    { id: "group-1", label: "Jogo 1", homeTeamId: a, awayTeamId: b, durationMinutes, isFinal: false },
    { id: "group-2", label: "Jogo 2", homeTeamId: c, awayTeamId: d, durationMinutes, isFinal: false },
    { id: "group-3", label: "Jogo 3", homeTeamId: a, awayTeamId: c, durationMinutes, isFinal: false },
    { id: "group-4", label: "Jogo 4", homeTeamId: b, awayTeamId: d, durationMinutes, isFinal: false },
    { id: "group-5", label: "Jogo 5", homeTeamId: a, awayTeamId: d, durationMinutes, isFinal: false },
    { id: "group-6", label: "Jogo 6", homeTeamId: b, awayTeamId: c, durationMinutes, isFinal: false },
    { id: "final", label: "Grande final", homeTeamId: "", awayTeamId: "", durationMinutes: finalDurationMinutes, isFinal: true },
  ];
}

export function calculateTournamentStandings(
  teams: Team[],
  fixtures: TournamentFixture[],
  matchesByFixture: Record<string, MatchRecord>
): TournamentStanding[] {
  const standings = teams.map<TournamentStanding>((team) => ({
    team,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
    goalDifference: 0,
    position: 0,
  }));
  const standingsById = new Map(standings.map((standing) => [standing.team.id || "", standing]));

  fixtures.filter((fixture) => !fixture.isFinal).forEach((fixture) => {
    const match = matchesByFixture[fixture.id];
    if (!match || match.status !== "finished") return;

    const home = standingsById.get(fixture.homeTeamId);
    const away = standingsById.get(fixture.awayTeamId);
    if (!home || !away) return;

    home.played += 1;
    away.played += 1;
    home.goalsFor += match.homeScore;
    home.goalsAgainst += match.awayScore;
    away.goalsFor += match.awayScore;
    away.goalsAgainst += match.homeScore;

    if (match.homeScore > match.awayScore) {
      home.wins += 1;
      home.points += 3;
      away.losses += 1;
    } else if (match.awayScore > match.homeScore) {
      away.wins += 1;
      away.points += 3;
      home.losses += 1;
    } else {
      home.draws += 1;
      away.draws += 1;
      home.points += 1;
      away.points += 1;
    }
  });

  standings.forEach((standing) => {
    standing.goalDifference = standing.goalsFor - standing.goalsAgainst;
  });

  const baseCompare = (left: TournamentStanding, right: TournamentStanding) =>
    right.points - left.points ||
    right.goalDifference - left.goalDifference ||
    right.goalsFor - left.goalsFor;

  standings.sort((left, right) => baseCompare(left, right));

  for (let start = 0; start < standings.length; ) {
    let end = start + 1;
    while (end < standings.length && baseCompare(standings[start], standings[end]) === 0) end += 1;
    let headToHeadWinnerId: string | null = null;

    if (end - start === 2) {
      const [left, right] = standings.slice(start, end);
      const headToHead = fixtures
        .filter((fixture) => !fixture.isFinal)
        .map((fixture) => ({ fixture, match: matchesByFixture[fixture.id] }))
        .find(({ fixture, match }) =>
          match?.status === "finished" &&
          ((fixture.homeTeamId === left.team.id && fixture.awayTeamId === right.team.id) ||
            (fixture.homeTeamId === right.team.id && fixture.awayTeamId === left.team.id))
        );

      if (headToHead?.match) {
        const leftWon =
          (headToHead.fixture.homeTeamId === left.team.id && headToHead.match.homeScore > headToHead.match.awayScore) ||
          (headToHead.fixture.awayTeamId === left.team.id && headToHead.match.awayScore > headToHead.match.homeScore);
        const rightWon =
          (headToHead.fixture.homeTeamId === right.team.id && headToHead.match.homeScore > headToHead.match.awayScore) ||
          (headToHead.fixture.awayTeamId === right.team.id && headToHead.match.awayScore > headToHead.match.homeScore);
        if (leftWon && !rightWon) headToHeadWinnerId = left.team.id || null;
        if (rightWon && !leftWon) {
          headToHeadWinnerId = right.team.id || null;
          standings.splice(start, 2, right, left);
        }
      }
    }

    standings.slice(start, end).forEach((standing, index) => {
      standing.position = headToHeadWinnerId ? start + index + 1 : start + 1;
    });
    start = end;
  }

  return standings;
}

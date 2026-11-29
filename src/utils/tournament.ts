import type { MatchRecord, Team } from "../types/player";

export type FixtureStage = "group" | "semi" | "final";

export interface TournamentFixture {
  id: string;
  label: string;
  /** Rodada da fase de grupos; o mata-mata usa 0. */
  round: number;
  stage: FixtureStage;
  homeTeamId: string;
  awayTeamId: string;
  durationMinutes: number;
  /** Mantido por conveniência das telas; equivale a stage === "final". */
  isFinal: boolean;
}

export interface TournamentFormat {
  /** Turno único ou ida e volta. */
  legs: 1 | 2;
  finalStage: "none" | "final" | "semis";
  groupDurationMinutes: number;
  finalDurationMinutes: number;
}

export const DEFAULT_TOURNAMENT_FORMAT: TournamentFormat = {
  legs: 1,
  finalStage: "final",
  groupDurationMinutes: 10,
  finalDurationMinutes: 20,
};

/** Fora desta faixa não é torneio de várzea: dois times é melhor de três, nove não cabe na tarde. */
export const MIN_TOURNAMENT_TEAMS = 3;
export const MAX_TOURNAMENT_TEAMS = 8;

/**
 * Rodadas de um todos-contra-todos pelo circle method.
 *
 * Fixa o primeiro time e gira os demais; com número ímpar entra um "bye",
 * que é quem folga na rodada. Sem o bye, alguém jogaria duas vezes na mesma
 * rodada — o time que sobra tem que descansar, não dobrar.
 */
function roundRobinRounds(teamIds: string[]): [string, string][][] {
  const BYE = "__bye__";
  const list = teamIds.length % 2 === 0 ? [...teamIds] : [...teamIds, BYE];
  const half = list.length / 2;
  const rounds: [string, string][][] = [];

  let rotating = list.slice(1);
  for (let round = 0; round < list.length - 1; round += 1) {
    const ordered = [list[0], ...rotating];
    const pairs: [string, string][] = [];
    for (let i = 0; i < half; i += 1) {
      const home = ordered[i];
      const away = ordered[ordered.length - 1 - i];
      if (home !== BYE && away !== BYE) {
        // Alternar o mando a cada rodada evita um time mandar em todas.
        pairs.push(round % 2 === 0 ? [home, away] : [away, home]);
      }
    }
    rounds.push(pairs);
    rotating = [rotating[rotating.length - 1], ...rotating.slice(0, -1)];
  }

  return rounds;
}

/**
 * Monta o chaveamento completo: fase de grupos mais o mata-mata configurado.
 *
 * Os ids são determinísticos (`g-<rodada>-<n>`, `semi-1`, `final`) porque é
 * por eles que uma partida salva se liga ao jogo do chaveamento; id aleatório
 * perderia o vínculo a cada recarregamento.
 */
export function buildTournamentFixtures(
  teamIds: string[],
  format: TournamentFormat = DEFAULT_TOURNAMENT_FORMAT
): TournamentFixture[] {
  if (teamIds.length < MIN_TOURNAMENT_TEAMS || teamIds.length > MAX_TOURNAMENT_TEAMS) return [];

  const fixtures: TournamentFixture[] = [];
  const baseRounds = roundRobinRounds(teamIds);
  const allRounds = format.legs === 2
    // Volta: mesmas rodadas com o mando invertido.
    ? [...baseRounds, ...baseRounds.map((round) => round.map(([home, away]) => [away, home] as [string, string]))]
    : baseRounds;

  allRounds.forEach((round, roundIndex) => {
    round.forEach(([homeTeamId, awayTeamId], matchIndex) => {
      fixtures.push({
        id: `g-${roundIndex + 1}-${matchIndex + 1}`,
        label: `Rodada ${roundIndex + 1} · Jogo ${matchIndex + 1}`,
        round: roundIndex + 1,
        stage: "group",
        homeTeamId,
        awayTeamId,
        durationMinutes: format.groupDurationMinutes,
        isFinal: false,
      });
    });
  });

  // O mata-mata nasce sem times: quem entra depende da classificação final.
  const knockout = (id: string, label: string, stage: FixtureStage): TournamentFixture => ({
    id,
    label,
    round: 0,
    stage,
    homeTeamId: "",
    awayTeamId: "",
    durationMinutes: format.finalDurationMinutes,
    isFinal: stage === "final",
  });

  if (format.finalStage === "semis") {
    fixtures.push(knockout("semi-1", "Semifinal 1", "semi"), knockout("semi-2", "Semifinal 2", "semi"));
  }
  if (format.finalStage !== "none") {
    fixtures.push(knockout("final", "Grande final", "final"));
  }

  return fixtures;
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

  fixtures.filter((fixture) => fixture.stage === "group").forEach((fixture) => {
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
        .filter((fixture) => fixture.stage === "group")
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

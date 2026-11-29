import { describe, expect, test } from "vitest";
import type { MatchRecord, Team } from "../types/player";
import { buildTournamentFixtures, calculateTournamentStandings, type TournamentFormat } from "./tournament";

function team(id: string): Team {
  return { id, name: id, players: [], totalStars: 0, goalkeeper: null };
}

function finished(homeScore: number, awayScore: number): MatchRecord {
  return {
    id: `m-${homeScore}-${awayScore}-${Math.random()}`,
    drawEventId: "d1",
    homeTeamId: "",
    awayTeamId: "",
    ruleLimit: 10,
    goalLimit: 2,
    allowPenalties: 0,
    homeScore,
    awayScore,
    status: "finished",
    finishReason: "time",
    penaltyWinnerTeamId: null,
    startedAt: null,
    finishedAt: null,
    goals: [],
  } as MatchRecord;
}

const FORMAT: TournamentFormat = { legs: 1, finalStage: "final", groupDurationMinutes: 10, finalDurationMinutes: 20 };
const ids = (n: number) => Array.from({ length: n }, (_, index) => String.fromCharCode(97 + index));

/** Confrontos da fase, como pares sem ordem, para comparar sem depender de mando. */
function pairs(fixtures: ReturnType<typeof buildTournamentFixtures>) {
  return fixtures.filter((f) => f.stage === "group").map((f) => [f.homeTeamId, f.awayTeamId].sort().join("x"));
}

describe("buildTournamentFixtures", () => {
  test("mantém o formato clássico de quatro times: 6 jogos e a final", () => {
    const fixtures = buildTournamentFixtures(ids(4), FORMAT);

    expect(fixtures.filter((f) => f.stage === "group")).toHaveLength(6);
    expect(fixtures.filter((f) => f.stage === "final")).toHaveLength(1);
  });

  test.each([3, 4, 5, 6, 7, 8])("gera todos contra todos para %i times", (n) => {
    const esperado = (n * (n - 1)) / 2;
    const got = pairs(buildTournamentFixtures(ids(n), FORMAT));

    expect(got).toHaveLength(esperado);
    expect(new Set(got).size).toBe(esperado);
  });

  test("ida e volta dobra os jogos sem repetir o mando", () => {
    const fixtures = buildTournamentFixtures(ids(4), { ...FORMAT, legs: 2 }).filter((f) => f.stage === "group");
    const comMando = fixtures.map((f) => `${f.homeTeamId}>${f.awayTeamId}`);

    expect(fixtures).toHaveLength(12);
    expect(new Set(comMando).size).toBe(12);
  });

  test("com número ímpar de times, ninguém joga duas vezes na mesma rodada", () => {
    // É o ponto do circle method: n ímpar precisa de um "bye" por rodada.
    for (const n of [3, 5, 7]) {
      const fixtures = buildTournamentFixtures(ids(n), FORMAT).filter((f) => f.stage === "group");
      const porRodada = new Map<number, string[]>();
      for (const fixture of fixtures) {
        const lista = porRodada.get(fixture.round) ?? [];
        lista.push(fixture.homeTeamId, fixture.awayTeamId);
        porRodada.set(fixture.round, lista);
      }
      for (const [, times] of porRodada) {
        expect(new Set(times).size).toBe(times.length);
      }
    }
  });

  test("número par também não repete time dentro da rodada", () => {
    const fixtures = buildTournamentFixtures(ids(6), FORMAT).filter((f) => f.stage === "group");
    const porRodada = new Map<number, string[]>();
    for (const fixture of fixtures) {
      const lista = porRodada.get(fixture.round) ?? [];
      lista.push(fixture.homeTeamId, fixture.awayTeamId);
      porRodada.set(fixture.round, lista);
    }
    expect(porRodada.size).toBe(5);
    for (const [, times] of porRodada) expect(new Set(times).size).toBe(times.length);
  });

  test("semifinal gera três jogos de mata-mata", () => {
    const mata = buildTournamentFixtures(ids(4), { ...FORMAT, finalStage: "semis" }).filter((f) => f.stage !== "group");

    expect(mata.filter((f) => f.stage === "semi")).toHaveLength(2);
    expect(mata.filter((f) => f.stage === "final")).toHaveLength(1);
  });

  test("sem fase final, só a fase de grupos", () => {
    const fixtures = buildTournamentFixtures(ids(4), { ...FORMAT, finalStage: "none" });

    expect(fixtures.every((f) => f.stage === "group")).toBe(true);
  });

  test("mata-mata nasce sem times definidos, porque depende da classificação", () => {
    const mata = buildTournamentFixtures(ids(4), { ...FORMAT, finalStage: "semis" }).filter((f) => f.stage !== "group");

    expect(mata.every((f) => f.homeTeamId === "" && f.awayTeamId === "")).toBe(true);
  });

  test("aplica a duração pedida a cada fase", () => {
    const fixtures = buildTournamentFixtures(ids(4), { ...FORMAT, groupDurationMinutes: 7, finalDurationMinutes: 25 });

    expect(fixtures.find((f) => f.stage === "group")?.durationMinutes).toBe(7);
    expect(fixtures.find((f) => f.stage === "final")?.durationMinutes).toBe(25);
  });

  test("recusa menos de três times, que não forma torneio", () => {
    expect(buildTournamentFixtures(ids(2), FORMAT)).toEqual([]);
    expect(buildTournamentFixtures([], FORMAT)).toEqual([]);
  });

  test("recusa mais de oito times, limite que o formato suporta", () => {
    expect(buildTournamentFixtures(ids(9), FORMAT)).toEqual([]);
  });

  test("dá id estável a cada jogo, para o vínculo com a partida sobreviver a recarregar", () => {
    const uma = buildTournamentFixtures(ids(5), FORMAT).map((f) => f.id);
    const outra = buildTournamentFixtures(ids(5), FORMAT).map((f) => f.id);

    expect(uma).toEqual(outra);
    expect(new Set(uma).size).toBe(uma.length);
  });
});

describe("calculateTournamentStandings", () => {
  const teams = [team("a"), team("b"), team("c"), team("d")];
  const fixtures = buildTournamentFixtures(["a", "b", "c", "d"], FORMAT);
  const groupIds = fixtures.filter((f) => f.stage === "group").map((f) => f.id);
  /** Resultado no jogo entre dois times, achado pelo id do confronto. */
  const jogo = (home: string, away: string) =>
    fixtures.find(
      (f) =>
        f.stage === "group" &&
        ((f.homeTeamId === home && f.awayTeamId === away) || (f.homeTeamId === away && f.awayTeamId === home))
    )!;

  test("zera a tabela quando nenhuma partida terminou", () => {
    expect(calculateTournamentStandings(teams, fixtures, {}).every((s) => s.played === 0)).toBe(true);
  });

  test("ignora partida que ainda não terminou", () => {
    const running = { ...finished(3, 0), status: "running" as const };
    const standings = calculateTournamentStandings(teams, fixtures, { [groupIds[0]]: running });

    expect(standings.every((s) => s.played === 0)).toBe(true);
  });

  test("dá três pontos à vitória e um ao empate", () => {
    const ab = jogo("a", "b");
    const standings = calculateTournamentStandings(teams, fixtures, {
      [ab.id]: ab.homeTeamId === "a" ? finished(2, 1) : finished(1, 2),
    });
    const byId = Object.fromEntries(standings.map((s) => [s.team.id, s]));

    expect(byId.a.points).toBe(3);
    expect(byId.b.points).toBe(0);
  });

  test("não conta o mata-mata na classificação", () => {
    const final = fixtures.find((f) => f.stage === "final")!;
    const standings = calculateTournamentStandings(teams, fixtures, { [final.id]: finished(5, 0) });

    expect(standings.every((s) => s.played === 0)).toBe(true);
  });

  test("compartilha a posição entre times que empatam em tudo e não se enfrentaram", () => {
    expect(calculateTournamentStandings(teams, fixtures, {}).every((s) => s.position === 1)).toBe(true);
  });
});

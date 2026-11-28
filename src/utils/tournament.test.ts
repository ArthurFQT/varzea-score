import { describe, expect, test } from "vitest";
import type { MatchRecord, Team } from "../types/player";
import { buildTournamentFixtures, calculateTournamentStandings } from "./tournament";

// Rede de segurança para a Etapa 6, que troca o chaveamento fixo de 4 times
// por geração para 3 a 8. O que estiver travado aqui é o comportamento de
// hoje; as asserções de formato mudam junto com aquela etapa.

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

describe("buildTournamentFixtures", () => {
  test("gera seis jogos de fase mais a final para quatro times", () => {
    const fixtures = buildTournamentFixtures(["a", "b", "c", "d"]);

    expect(fixtures).toHaveLength(7);
    expect(fixtures.filter((f) => !f.isFinal)).toHaveLength(6);
    expect(fixtures.at(-1)?.isFinal).toBe(true);
  });

  test("faz todo mundo enfrentar todo mundo uma vez", () => {
    const confrontos = buildTournamentFixtures(["a", "b", "c", "d"])
      .filter((f) => !f.isFinal)
      .map((f) => [f.homeTeamId, f.awayTeamId].sort().join("x"));

    expect(new Set(confrontos).size).toBe(6);
  });

  test("deixa a final sem times definidos", () => {
    const final = buildTournamentFixtures(["a", "b", "c", "d"]).at(-1);

    expect(final?.homeTeamId).toBe("");
    expect(final?.awayTeamId).toBe("");
  });

  test("aplica a duração pedida à fase e à final", () => {
    const fixtures = buildTournamentFixtures(["a", "b", "c", "d"], 7, 25);

    expect(fixtures[0].durationMinutes).toBe(7);
    expect(fixtures.at(-1)?.durationMinutes).toBe(25);
  });

  // Limitação conhecida de hoje, não regra desejada: a Etapa 6 troca estas
  // duas asserções por chaveamento gerado de 3 a 8 times.
  test("hoje não gera chaveamento para três times", () => {
    expect(buildTournamentFixtures(["a", "b", "c"])).toEqual([]);
  });

  test("hoje não gera chaveamento para cinco times", () => {
    expect(buildTournamentFixtures(["a", "b", "c", "d", "e"])).toEqual([]);
  });
});

describe("calculateTournamentStandings", () => {
  const teams = [team("a"), team("b"), team("c"), team("d")];
  const fixtures = buildTournamentFixtures(["a", "b", "c", "d"]);

  test("zera a tabela quando nenhuma partida terminou", () => {
    const standings = calculateTournamentStandings(teams, fixtures, {});

    expect(standings.every((s) => s.played === 0 && s.points === 0)).toBe(true);
  });

  test("ignora partida que ainda não terminou", () => {
    const running = { ...finished(3, 0), status: "running" as const };
    const standings = calculateTournamentStandings(teams, fixtures, { "group-1": running });

    expect(standings.every((s) => s.played === 0)).toBe(true);
  });

  test("dá três pontos à vitória e um ao empate", () => {
    const standings = calculateTournamentStandings(teams, fixtures, {
      "group-1": finished(2, 1), // a vence b
      "group-2": finished(1, 1), // c empata d
    });
    const byId = Object.fromEntries(standings.map((s) => [s.team.id, s]));

    expect(byId.a.points).toBe(3);
    expect(byId.b.points).toBe(0);
    expect(byId.c.points).toBe(1);
    expect(byId.d.points).toBe(1);
  });

  test("não conta a final na classificação", () => {
    const standings = calculateTournamentStandings(teams, fixtures, { final: finished(5, 0) });

    expect(standings.every((s) => s.played === 0)).toBe(true);
  });

  test("calcula saldo de gols", () => {
    const standings = calculateTournamentStandings(teams, fixtures, { "group-1": finished(4, 1) });
    const byId = Object.fromEntries(standings.map((s) => [s.team.id, s]));

    expect(byId.a.goalDifference).toBe(3);
    expect(byId.b.goalDifference).toBe(-3);
  });

  test("ordena por pontos antes de saldo", () => {
    const standings = calculateTournamentStandings(teams, fixtures, {
      "group-1": finished(1, 0), // a vence b por 1
      "group-2": finished(9, 0), // c atropela d
    });

    // c tem o mesmo tanto de pontos que a, mas saldo muito maior.
    expect(standings[0].team.id).toBe("c");
    expect(standings[1].team.id).toBe("a");
  });

  test("desempata por confronto direto quando pontos, saldo e gols empatam", () => {
    const standings = calculateTournamentStandings(teams, fixtures, {
      "group-1": finished(1, 0), // a vence b
      "group-4": finished(2, 1), // b vence d
      "group-5": finished(1, 2), // d vence a
    });
    const positions = Object.fromEntries(standings.map((s) => [s.team.id, s.position]));

    // a e b fecham idênticos: 3 pontos, saldo 0, 2 gols. a venceu o confronto direto.
    expect(positions.a).toBeLessThan(positions.b);
  });

  // Limitação conhecida: o desempate por confronto direto só roda para um
  // grupo de exatamente dois times (tournament.ts:102). Com três empatados em
  // tudo, todos compartilham a mesma posição mesmo havendo confronto entre eles.
  test("hoje não desempata grupo de três times empatados", () => {
    const standings = calculateTournamentStandings(teams, fixtures, {
      "group-1": finished(1, 0), // a vence b
      "group-3": finished(0, 1), // c vence a
      "group-6": finished(1, 0), // b vence c
    });
    const positions = Object.fromEntries(standings.map((s) => [s.team.id, s.position]));

    expect([positions.a, positions.b, positions.c]).toEqual([1, 1, 1]);
  });

  test("compartilha a posição entre times que empatam em tudo e não se enfrentaram", () => {
    const standings = calculateTournamentStandings(teams, fixtures, {});

    expect(standings.every((s) => s.position === 1)).toBe(true);
  });
});

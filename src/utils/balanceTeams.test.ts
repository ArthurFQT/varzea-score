import { describe, expect, test } from "vitest";
import type { RatedPlayer, Stars } from "../types/player";
import { assignGoalkeepers, balanceOutfieldPlayers } from "./balanceTeams";

// balanceOutfieldPlayers embaralha a cada chamada, então as asserções são
// sobre invariantes (ninguém se perde, o desequilíbrio tem teto), nunca sobre
// uma escalação específica.

function player(name: string, stars: Stars | null): RatedPlayer {
  return { id: name, name, key: name.toLowerCase(), stars, isPago: true, hasCheck: true, include: true, raw: "" };
}

function squad(starsList: Stars[]): RatedPlayer[] {
  return starsList.map((stars, index) => player(`J${index + 1}`, stars));
}

describe("balanceOutfieldPlayers", () => {
  test("devolve lista vazia sem jogadores", () => {
    expect(balanceOutfieldPlayers([], 5)).toEqual([]);
  });

  test("devolve lista vazia quando playersPerTeam não é positivo", () => {
    expect(balanceOutfieldPlayers(squad([3, 3]), 0)).toEqual([]);
  });

  test("monta o número de times mais próximo do tamanho pedido", () => {
    expect(balanceOutfieldPlayers(squad(Array<Stars>(10).fill(3)), 5)).toHaveLength(2);
    expect(balanceOutfieldPlayers(squad(Array<Stars>(12).fill(3)), 4)).toHaveLength(3);
  });

  test("não perde nem duplica jogador", () => {
    const players = squad([5, 4, 4, 3, 3, 2, 2, 1, 1, 5]);
    const placed = balanceOutfieldPlayers(players, 5).flatMap((team) => team.players);

    expect(placed).toHaveLength(players.length);
    expect(new Set(placed.map((p) => p.id)).size).toBe(players.length);
  });

  test("mantém a soma de estrelas dos times próxima", () => {
    const teams = balanceOutfieldPlayers(squad([5, 5, 4, 4, 3, 3, 2, 2, 1, 1]), 5);
    const totals = teams.map((team) => team.totalStars);

    // Dois times de 5, soma total 30: um reparto perfeito dá 15 a 15.
    expect(Math.max(...totals) - Math.min(...totals)).toBeLessThanOrEqual(2);
  });

  test("conta jogador sem nota como uma estrela", () => {
    const teams = balanceOutfieldPlayers([player("A", null), player("B", null)], 1);

    expect(teams.reduce((sum, team) => sum + team.totalStars, 0)).toBe(2);
  });

  test("respeita o tamanho máximo por time", () => {
    const teams = balanceOutfieldPlayers(squad(Array<Stars>(10).fill(3)), 5);

    teams.forEach((team) => expect(team.players.length).toBeLessThanOrEqual(5));
  });

  test("dá uma cor a cada time", () => {
    const teams = balanceOutfieldPlayers(squad(Array<Stars>(8).fill(3)), 4);

    teams.forEach((team) => expect(team.color).toBeTruthy());
  });
});

describe("assignGoalkeepers", () => {
  const emptyTeams = () => [
    { players: [], totalStars: 0, goalkeeper: null },
    { players: [], totalStars: 0, goalkeeper: null },
  ];

  test("põe um goleiro em cada time", () => {
    const { teams, leftover } = assignGoalkeepers(emptyTeams(), [player("G1", 4), player("G2", 3)]);

    expect(teams.every((team) => team.goalkeeper !== null)).toBe(true);
    expect(leftover).toHaveLength(0);
  });

  test("devolve como reserva o goleiro que sobra", () => {
    const { teams, leftover } = assignGoalkeepers(emptyTeams(), [player("G1", 5), player("G2", 4), player("G3", 1)]);

    expect(teams.filter((team) => team.goalkeeper !== null)).toHaveLength(2);
    expect(leftover.map((g) => g.name)).toEqual(["G3"]);
  });

  test("deixa o time sem goleiro quando faltam goleiros", () => {
    const { teams } = assignGoalkeepers(emptyTeams(), [player("G1", 4)]);

    expect(teams.filter((team) => team.goalkeeper !== null)).toHaveLength(1);
  });

  test("manda os mais bem avaliados para a quadra antes da reserva", () => {
    const { leftover } = assignGoalkeepers(emptyTeams(), [player("Fraco", 1), player("Forte", 5), player("Medio", 3)]);

    expect(leftover.map((g) => g.name)).toEqual(["Fraco"]);
  });

  test("não altera os times recebidos", () => {
    const original = emptyTeams();
    assignGoalkeepers(original, [player("G1", 4), player("G2", 3)]);

    expect(original.every((team) => team.goalkeeper === null)).toBe(true);
  });
});

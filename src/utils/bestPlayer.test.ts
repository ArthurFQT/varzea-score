import { describe, expect, test } from "vitest";
import type { MatchRecord } from "../types/player";
import { calculateBestPlayers } from "./bestPlayer";

function match(goals: { scorer?: string; assist?: string }[]): MatchRecord {
  return {
    id: `m${Math.random()}`,
    drawEventId: "d1",
    homeTeamId: "h",
    awayTeamId: "a",
    ruleLimit: 10,
    goalLimit: 2,
    allowPenalties: 0,
    homeScore: 0,
    awayScore: 0,
    status: "finished",
    finishReason: "time",
    penaltyWinnerTeamId: null,
    startedAt: null,
    finishedAt: null,
    goals: goals.map((goal, index) => ({
      id: `g${index}`,
      teamId: "h",
      playerKey: goal.scorer ?? null,
      playerName: goal.scorer ?? null,
      assistPlayerKey: goal.assist ?? null,
      assistPlayerName: goal.assist ?? null,
      minute: null,
    })),
  } as MatchRecord;
}

describe("calculateBestPlayers", () => {
  test("soma gol e assistência como participação", () => {
    const [best] = calculateBestPlayers([match([{ scorer: "ana", assist: "bia" }, { scorer: "ana" }])]);

    expect(best.key).toBe("ana");
    expect(best.goals).toBe(2);
    expect(best.assists).toBe(0);
    expect(best.value).toBe(2);
  });

  test("quem só deu assistência também participa", () => {
    const ranked = calculateBestPlayers([match([{ scorer: "ana", assist: "bia" }])]);
    const bia = ranked.find((entry) => entry.key === "bia");

    expect(bia?.assists).toBe(1);
    expect(bia?.value).toBe(1);
  });

  test("conta gol e assistência do mesmo jogador em lances diferentes", () => {
    const [best] = calculateBestPlayers([match([{ scorer: "ana" }, { scorer: "bia", assist: "ana" }])]);

    expect(best.key).toBe("ana");
    expect(best.goals).toBe(1);
    expect(best.assists).toBe(1);
    expect(best.value).toBe(2);
  });

  test("ordena por participação, do maior para o menor", () => {
    const ranked = calculateBestPlayers([
      match([{ scorer: "ana" }, { scorer: "ana" }, { scorer: "bia", assist: "cris" }]),
    ]);

    expect(ranked.map((entry) => entry.key)).toEqual(["ana", "bia", "cris"]);
  });

  test("empate em participação desempata por gols, não por assistências", () => {
    // Dois com 2 participações: quem fez o gol vem antes de quem só deu passe.
    const ranked = calculateBestPlayers([
      match([{ scorer: "artilheiro" }, { scorer: "artilheiro" }]),
      match([{ scorer: "x", assist: "garcom" }, { scorer: "y", assist: "garcom" }]),
    ]);

    expect(ranked[0].key).toBe("artilheiro");
  });

  test("empate total desempata por nome, para a ordem não variar", () => {
    const ranked = calculateBestPlayers([match([{ scorer: "zeca" }, { scorer: "ana" }])]);

    expect(ranked.map((entry) => entry.key)).toEqual(["ana", "zeca"]);
  });

  test("ignora gol sem autor registrado", () => {
    expect(calculateBestPlayers([match([{}, {}])])).toEqual([]);
  });

  test("devolve lista vazia sem partidas", () => {
    expect(calculateBestPlayers([])).toEqual([]);
  });

  test("ignora partida que não terminou", () => {
    const running = { ...match([{ scorer: "ana" }]), status: "running" as const };

    expect(calculateBestPlayers([running])).toEqual([]);
  });
});

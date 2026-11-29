import { describe, expect, test } from "vitest";
import type { PlayerAggregate } from "../types/player";
import { pickHighlights, rankPlayers } from "./playerRanking";

function p(key: string, over: Partial<PlayerAggregate> = {}): PlayerAggregate {
  return {
    key,
    name: key,
    stars: 3,
    preferredPosition: "line",
    peladas: 0,
    matches: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goals: 0,
    assists: 0,
    ...over,
  };
}

describe("rankPlayers", () => {
  const squad = [
    p("italo", { name: "Ítalo", stars: 5, goals: 9, matches: 10, wins: 7 }),
    p("joao", { name: "João", stars: 3, goals: 2, matches: 10, wins: 2 }),
    p("neto", { name: "Neto", stars: 4, goals: 5, matches: 4, wins: 4 }),
  ];

  test("acha por nome sem depender de acento", () => {
    expect(rankPlayers(squad, { query: "italo", sortBy: "name" }).map((x) => x.key)).toEqual(["italo"]);
    expect(rankPlayers(squad, { query: "joao", sortBy: "name" }).map((x) => x.key)).toEqual(["joao"]);
  });

  test("acha por pedaço do nome", () => {
    expect(rankPlayers(squad, { query: "et", sortBy: "name" }).map((x) => x.key)).toEqual(["neto"]);
  });

  test("sem busca, devolve todo mundo", () => {
    expect(rankPlayers(squad, { query: "", sortBy: "name" })).toHaveLength(3);
  });

  test("ordena por nome em ordem alfabética local", () => {
    expect(rankPlayers(squad, { query: "", sortBy: "name" }).map((x) => x.key)).toEqual(["italo", "joao", "neto"]);
  });

  test("ordena por estrelas, da maior para a menor", () => {
    expect(rankPlayers(squad, { query: "", sortBy: "stars" }).map((x) => x.key)).toEqual(["italo", "neto", "joao"]);
  });

  test("ordena por gols", () => {
    expect(rankPlayers(squad, { query: "", sortBy: "goals" }).map((x) => x.key)).toEqual(["italo", "neto", "joao"]);
  });

  test("ordena por aproveitamento, não por vitórias absolutas", () => {
    // Neto tem 4 vitórias em 4 jogos; Ítalo tem 7 em 10. Mais vitórias não é melhor aproveitamento.
    expect(rankPlayers(squad, { query: "", sortBy: "winRate" }).map((x) => x.key)).toEqual(["neto", "italo", "joao"]);
  });

  test("quem nunca jogou fica por último no aproveitamento, não em primeiro", () => {
    const comEstreante = [...squad, p("novato")];
    expect(rankPlayers(comEstreante, { query: "", sortBy: "winRate" }).at(-1)?.key).toBe("novato");
  });

  test("desempata por nome, para a ordem não variar entre carregamentos", () => {
    const empatados = [p("zeca", { goals: 3 }), p("ana", { goals: 3 })];
    expect(rankPlayers(empatados, { query: "", sortBy: "goals" }).map((x) => x.key)).toEqual(["ana", "zeca"]);
  });
});

describe("pickHighlights", () => {
  test("aponta artilheiro, melhor aproveitamento e mais presente", () => {
    const { topScorer, bestWinRate, mostPresent } = pickHighlights([
      p("artilheiro", { goals: 12, matches: 10, wins: 3, peladas: 5 }),
      p("vencedor", { goals: 1, matches: 8, wins: 7, peladas: 4 }),
      p("presente", { goals: 2, matches: 20, wins: 5, peladas: 14 }),
    ]);

    expect(topScorer?.key).toBe("artilheiro");
    expect(bestWinRate?.key).toBe("vencedor");
    expect(mostPresent?.key).toBe("presente");
  });

  test("exige um mínimo de jogos para o aproveitamento valer", () => {
    // Um jogo, uma vitória, 100% não é destaque — é amostra pequena.
    const { bestWinRate } = pickHighlights([
      p("sortudo", { matches: 1, wins: 1 }),
      p("constante", { matches: 10, wins: 7 }),
    ]);

    expect(bestWinRate?.key).toBe("constante");
  });

  test("não aponta artilheiro quando ninguém marcou", () => {
    expect(pickHighlights([p("a"), p("b")]).topScorer).toBeNull();
  });

  test("devolve tudo nulo sem jogadores", () => {
    expect(pickHighlights([])).toEqual({ topScorer: null, bestWinRate: null, mostPresent: null });
  });
});

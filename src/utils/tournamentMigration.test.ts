import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { clearLegacyTournament, readLegacyTournament } from "./tournamentMigration";

/** localStorage de mentira: o teste roda em node, sem window. */
function stubStorage(entries: Record<string, string> = {}) {
  const store = new Map(Object.entries(entries));
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      removeItem: (key: string) => store.delete(key),
    },
  });
  return store;
}

const DRAW = "abc";
const legacy = (over: object = {}) =>
  JSON.stringify({
    teamIds: ["t1", "t2", "t3", "t4"],
    fixtureMatchIds: { "group-1": "m1", "group-3": "m3", final: "mf" },
    durationMinutes: 7,
    finalDurationMinutes: 25,
    goalLimit: 2,
    ...over,
  });

beforeEach(() => stubStorage());
afterEach(() => vi.unstubAllGlobals());

describe("readLegacyTournament", () => {
  test("devolve null quando não há nada salvo", () => {
    expect(readLegacyTournament(DRAW)).toBeNull();
  });

  test("traduz os ids antigos do chaveamento para os novos", () => {
    stubStorage({ [`tournament:${DRAW}`]: legacy() });

    // group-1 era a rodada 1 jogo 1; group-3 era a rodada 2 jogo 1.
    expect(readLegacyTournament(DRAW)?.fixtureMatchIds).toEqual({
      "g-1-1": "m1",
      "g-2-1": "m3",
      final: "mf",
    });
  });

  test("preserva times, duração e limite de gols", () => {
    stubStorage({ [`tournament:${DRAW}`]: legacy() });
    const format = readLegacyTournament(DRAW)!.format;

    expect(format.teamIds).toEqual(["t1", "t2", "t3", "t4"]);
    expect(format.groupDurationMinutes).toBe(7);
    expect(format.finalDurationMinutes).toBe(25);
    expect(format.goalLimit).toBe(2);
  });

  test("assume o formato antigo: turno único com final", () => {
    stubStorage({ [`tournament:${DRAW}`]: legacy() });
    const format = readLegacyTournament(DRAW)!.format;

    expect(format.legs).toBe("single");
    expect(format.finalStage).toBe("final");
  });

  test("usa os padrões quando o salvo não tinha as regras", () => {
    stubStorage({
      [`tournament:${DRAW}`]: JSON.stringify({ teamIds: ["t1"], fixtureMatchIds: {} }),
    });
    const format = readLegacyTournament(DRAW)!.format;

    expect(format.groupDurationMinutes).toBe(10);
    expect(format.finalDurationMinutes).toBe(20);
    expect(format.goalLimit).toBe(30);
  });

  test("descarta vínculo cujo id antigo não existe mais", () => {
    stubStorage({
      [`tournament:${DRAW}`]: legacy({ fixtureMatchIds: { "group-1": "m1", inventado: "mx" } }),
    });

    expect(readLegacyTournament(DRAW)?.fixtureMatchIds).toEqual({ "g-1-1": "m1" });
  });

  test("devolve null com json quebrado, em vez de explodir", () => {
    stubStorage({ [`tournament:${DRAW}`]: "{isto nao e json" });

    expect(readLegacyTournament(DRAW)).toBeNull();
  });

  test("devolve null quando não há times salvos", () => {
    stubStorage({ [`tournament:${DRAW}`]: JSON.stringify({ teamIds: [], fixtureMatchIds: {} }) });

    expect(readLegacyTournament(DRAW)).toBeNull();
  });

  test("não quebra quando o armazenamento está bloqueado", () => {
    // Aba privada: getItem lança em vez de devolver null.
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("bloqueado");
        },
      },
    });

    expect(readLegacyTournament(DRAW)).toBeNull();
  });
});

describe("clearLegacyTournament", () => {
  test("remove o registro depois de migrado", () => {
    const store = stubStorage({ [`tournament:${DRAW}`]: legacy() });
    clearLegacyTournament(DRAW);

    expect(store.has(`tournament:${DRAW}`)).toBe(false);
  });
});

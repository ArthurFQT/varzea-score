import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { buildTournamentFixtures } from "./tournament";
import { clearLegacyTournament, readLegacyTournament } from "./tournamentMigration";

/** Acha o id do jogo novo que ficou com determinada partida. */
function idDe(migrado: { fixtureMatchIds: Record<string, string> }, matchId: string): string {
  const achado = Object.entries(migrado.fixtureMatchIds).find(([, id]) => id === matchId);
  if (!achado) throw new Error(`partida ${matchId} nao foi migrada`);
  return achado[0];
}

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

  test("traduz cada id antigo para o jogo do MESMO confronto", () => {
    stubStorage({ [`tournament:${DRAW}`]: legacy() });
    const migrado = readLegacyTournament(DRAW)!;

    // A primeira versão mapeou por posição e errou: "group-1" era t1·t2 e foi
    // parar num jogo t1·t4. Aqui a asserção é o confronto, não o id, porque é
    // o confronto que decide de quem é o gol na classificação.
    const novos = buildTournamentFixtures(migrado.format.teamIds);
    const confronto = (fixtureId: string) => {
      const f = novos.find((candidate) => candidate.id === fixtureId)!;
      return [f.homeTeamId, f.awayTeamId].sort().join("x");
    };

    expect(confronto(idDe(migrado, "m1"))).toBe("t1xt2"); // group-1
    expect(confronto(idDe(migrado, "m3"))).toBe("t1xt3"); // group-3
    expect(migrado.fixtureMatchIds.final).toBe("mf");
  });

  test("não embaralha os confrontos ao migrar a fase inteira", () => {
    stubStorage({
      [`tournament:${DRAW}`]: legacy({
        fixtureMatchIds: {
          "group-1": "m1", "group-2": "m2", "group-3": "m3",
          "group-4": "m4", "group-5": "m5", "group-6": "m6",
        },
      }),
    });
    const migrado = readLegacyTournament(DRAW)!;
    const novos = buildTournamentFixtures(migrado.format.teamIds);
    const confronto = (fixtureId: string) => {
      const f = novos.find((candidate) => candidate.id === fixtureId)!;
      return [f.homeTeamId, f.awayTeamId].sort().join("x");
    };

    // Os seis confrontos do formato antigo, na ordem em que ele os listava.
    expect([
      confronto(idDe(migrado, "m1")), confronto(idDe(migrado, "m2")), confronto(idDe(migrado, "m3")),
      confronto(idDe(migrado, "m4")), confronto(idDe(migrado, "m5")), confronto(idDe(migrado, "m6")),
    ]).toEqual(["t1xt2", "t3xt4", "t1xt3", "t2xt4", "t1xt4", "t2xt3"]);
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
    const migrado = readLegacyTournament(DRAW)!;

    expect(Object.values(migrado.fixtureMatchIds)).toEqual(["m1"]);
    // E o jogo de destino é mesmo o confronto que "group-1" representava.
    const destino = buildTournamentFixtures(migrado.format.teamIds).find(
      (f) => f.id === idDe(migrado, "m1")
    )!;
    expect([destino.homeTeamId, destino.awayTeamId].sort()).toEqual(["t1", "t2"]);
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

import type { TournamentFormatInput } from "./tournamentApi";

/** O formato que o `localStorage` usava antes do torneio ir para o banco. */
interface LegacyTournament {
  teamIds: string[];
  fixtureMatchIds: Record<string, string>;
  durationMinutes?: number;
  finalDurationMinutes?: number;
  goalLimit?: number;
}

/** Os ids de jogo do formato antigo, fixo em 4 times. */
const LEGACY_FIXTURE_IDS: Record<string, string> = {
  "group-1": "g-1-1",
  "group-2": "g-1-2",
  "group-3": "g-2-1",
  "group-4": "g-2-2",
  "group-5": "g-3-1",
  "group-6": "g-3-2",
  final: "final",
};

export interface LegacyMigration {
  format: TournamentFormatInput;
  /** Vínculos já traduzidos para os ids novos. */
  fixtureMatchIds: Record<string, string>;
}

/**
 * Lê o torneio que ficou no `localStorage` deste navegador e traduz para o
 * formato do banco.
 *
 * O chaveamento antigo tinha ids próprios ("group-3") que o circle method não
 * gera mais; sem traduzir, as partidas já jogadas perderiam o vínculo e o
 * torneio pareceria não ter começado. O mapa cobre só o caso de 4 times, que
 * é o único que o formato antigo sabia montar.
 */
export function readLegacyTournament(drawEventId: string): LegacyMigration | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(`tournament:${drawEventId}`);
  } catch {
    return null; // modo privado, armazenamento bloqueado: não há o que migrar
  }
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as LegacyTournament;
    if (!Array.isArray(parsed.teamIds) || parsed.teamIds.length === 0) return null;

    const fixtureMatchIds: Record<string, string> = {};
    for (const [legacyId, matchId] of Object.entries(parsed.fixtureMatchIds ?? {})) {
      const novo = LEGACY_FIXTURE_IDS[legacyId];
      if (novo && typeof matchId === "string") fixtureMatchIds[novo] = matchId;
    }

    return {
      format: {
        teamIds: parsed.teamIds.filter((id) => typeof id === "string"),
        legs: "single",
        finalStage: "final",
        groupDurationMinutes: parsed.durationMinutes ?? 10,
        finalDurationMinutes: parsed.finalDurationMinutes ?? 20,
        goalLimit: parsed.goalLimit ?? 30,
      },
      fixtureMatchIds,
    };
  } catch {
    return null;
  }
}

export function clearLegacyTournament(drawEventId: string): void {
  try {
    window.localStorage.removeItem(`tournament:${drawEventId}`);
  } catch {
    // Nada a fazer: o dado já foi copiado para o banco.
  }
}

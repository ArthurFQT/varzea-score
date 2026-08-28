import type { PlayerDatabase } from "../types/player";

const STORAGE_KEY = "sorteio-pelada:players-db";

/**
 * Persistência simples em localStorage: cada navegador guarda o próprio
 * histórico de notas dos jogadores, sem precisar de backend. Se um dia
 * o app ganhar login/backend, essa é a única camada que precisa mudar.
 */
export function loadPlayerDatabase(): PlayerDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PlayerDatabase) : {};
  } catch (error) {
    console.error("Não foi possível ler o banco de jogadores", error);
    return {};
  }
}

export function savePlayerDatabase(db: PlayerDatabase): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return true;
  } catch (error) {
    console.error("Não foi possível salvar o banco de jogadores", error);
    return false;
  }
}

/**
 * Dispara o download do banco de jogadores como um arquivo .json, para
 * a pessoa organizadora compartilhar com outra máquina/pessoa.
 */
export function downloadPlayerDatabase(db: PlayerDatabase): void {
  const date = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `banco-jogadores-pelada-${date}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function isValidRecord(value: unknown): value is { name: string; stars: number } {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.name === "string" &&
    record.name.trim().length > 0 &&
    typeof record.stars === "number" &&
    Number.isInteger(record.stars) &&
    record.stars >= 1 &&
    record.stars <= 5
  );
}

export interface ImportResult {
  database: PlayerDatabase;
  validCount: number;
  skippedCount: number;
}

/**
 * Valida o conteúdo de um arquivo .json importado. Entradas malformadas
 * são descartadas silenciosamente (e contadas), em vez de derrubar a
 * importação inteira por causa de um registro ruim.
 */
export function parseImportedDatabase(raw: unknown): ImportResult {
  const database: PlayerDatabase = {};
  let validCount = 0;
  let skippedCount = 0;

  if (raw && typeof raw === "object") {
    for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
      if (isValidRecord(value)) {
        database[key] = { name: value.name, stars: value.stars as PlayerDatabase[string]["stars"] };
        validCount += 1;
      } else {
        skippedCount += 1;
      }
    }
  }

  return { database, validCount, skippedCount };
}

/**
 * Combina o banco atual com um banco importado: jogadores novos são
 * adicionados e jogadores já existentes têm a nota atualizada pela do
 * arquivo importado, sem apagar ninguém que só existia localmente.
 */
export function mergePlayerDatabases(current: PlayerDatabase, incoming: PlayerDatabase): PlayerDatabase {
  return { ...current, ...incoming };
}

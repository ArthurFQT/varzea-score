import type { PlayerAggregate, PlayerDatabase, PlayerHistoryEntry } from "../types/player";
import { apiRequest } from "./apiClient";

/** Elenco com desempenho acumulado, para a tela de banco de jogadores. */
export function loadPlayerStats(): Promise<PlayerAggregate[]> {
  return apiRequest<PlayerAggregate[]>("/players/stats");
}

/** Histórico por pelada de um jogador qualquer. */
export function loadPlayerHistory(key: string): Promise<PlayerHistoryEntry[]> {
  return apiRequest<PlayerHistoryEntry[]>(`/players/${encodeURIComponent(key)}/history`);
}

export function loadPlayerDatabase(): Promise<PlayerDatabase> {
  return apiRequest<PlayerDatabase>("/players");
}

export function savePlayers(entries: { key: string; name: string; stars: PlayerDatabase[string]["stars"] }[]): Promise<void> {
  return apiRequest<void>("/players/bulk", {
    method: "POST",
    body: JSON.stringify({ players: entries }),
  });
}

export function savePlayerStars(key: string, stars: PlayerDatabase[string]["stars"]): Promise<void> {
  return apiRequest<void>(`/players/${encodeURIComponent(key)}`, {
    method: "PATCH",
    body: JSON.stringify({ stars }),
  });
}

export function savePlayerPosition(key: string, preferredPosition: NonNullable<PlayerDatabase[string]["preferredPosition"]>): Promise<void> {
  return apiRequest<void>(`/players/${encodeURIComponent(key)}/position`, {
    method: "PATCH",
    body: JSON.stringify({ preferredPosition }),
  });
}

export function deletePlayer(key: string): Promise<void> {
  return apiRequest<void>(`/players/${encodeURIComponent(key)}`, { method: "DELETE" });
}

export function importPlayerDatabase(db: PlayerDatabase): Promise<PlayerDatabase> {
  return apiRequest<PlayerDatabase>("/players/import", {
    method: "POST",
    body: JSON.stringify({ database: db }),
  });
}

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

function isValidRecord(value: unknown): value is { name: string; stars: number; preferredPosition?: string } {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.name === "string" &&
    record.name.trim().length > 0 &&
    typeof record.stars === "number" &&
    Number.isInteger(record.stars) &&
    record.stars >= 1 &&
    record.stars <= 5 &&
    (record.preferredPosition === undefined || record.preferredPosition === "line" || record.preferredPosition === "goalkeeper")
  );
}

export interface ImportResult {
  database: PlayerDatabase;
  validCount: number;
  skippedCount: number;
}

export function parseImportedDatabase(raw: unknown): ImportResult {
  const database: PlayerDatabase = {};
  let validCount = 0;
  let skippedCount = 0;

  if (raw && typeof raw === "object") {
    for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
      if (isValidRecord(value)) {
        database[key] = {
          name: value.name,
          stars: value.stars as PlayerDatabase[string]["stars"],
          preferredPosition: value.preferredPosition as PlayerDatabase[string]["preferredPosition"],
        };
        validCount += 1;
      } else {
        skippedCount += 1;
      }
    }
  }

  return { database, validCount, skippedCount };
}

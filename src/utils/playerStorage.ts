import type { PlayerDatabase } from "../types/player";
import { apiRequest } from "./apiClient";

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

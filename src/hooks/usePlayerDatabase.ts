import { useCallback, useEffect, useState } from "react";
import type { PlayerDatabase, Stars } from "../types/player";
import { loadPlayerDatabase, mergePlayerDatabases, savePlayerDatabase } from "../utils/playerStorage";

export function usePlayerDatabase() {
  const [db, setDb] = useState<PlayerDatabase>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setDb(loadPlayerDatabase());
    setLoaded(true);
  }, []);

  const rateMany = useCallback((entries: { key: string; name: string; stars: Stars }[]) => {
    setDb((prev) => {
      const next = { ...prev };
      entries.forEach(({ key, name, stars }) => {
        next[key] = { name, stars };
      });
      savePlayerDatabase(next);
      return next;
    });
  }, []);

  const updateStars = useCallback((key: string, stars: Stars) => {
    setDb((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      const next = { ...prev, [key]: { ...existing, stars } };
      savePlayerDatabase(next);
      return next;
    });
  }, []);

  const removePlayer = useCallback((key: string) => {
    setDb((prev) => {
      const next = { ...prev };
      delete next[key];
      savePlayerDatabase(next);
      return next;
    });
  }, []);

  const importDatabase = useCallback((incoming: PlayerDatabase) => {
    setDb((prev) => {
      const next = mergePlayerDatabases(prev, incoming);
      savePlayerDatabase(next);
      return next;
    });
  }, []);

  return { db, loaded, rateMany, updateStars, removePlayer, importDatabase };
}

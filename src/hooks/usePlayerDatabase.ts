import { useCallback, useEffect, useState } from "react";
import type { PlayerDatabase, PlayerPosition, Stars } from "../types/player";
import {
  deletePlayer,
  importPlayerDatabase,
  loadPlayerDatabase,
  savePlayerPosition,
  savePlayerStars,
  savePlayers,
} from "../utils/playerStorage";

export function usePlayerDatabase() {
  const [db, setDb] = useState<PlayerDatabase>({});
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    loadPlayerDatabase()
      .then((database) => {
        if (!active) return;
        setDb(database);
        setError("");
      })
      .catch((loadError) => {
        console.error("Nao foi possivel carregar o banco de jogadores", loadError);
        if (active) setError("Nao foi possivel conectar ao banco de jogadores.");
      })
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const rateMany = useCallback(async (entries: { key: string; name: string; stars: Stars }[]) => {
    if (entries.length === 0) return;

    await savePlayers(entries);
    setDb((prev) => {
      const next = { ...prev };
      entries.forEach(({ key, name, stars }) => {
        next[key] = { name, stars };
      });
      return next;
    });
    setError("");
  }, []);

  const updateStars = useCallback(async (key: string, stars: Stars) => {
    await savePlayerStars(key, stars);
    setDb((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      return { ...prev, [key]: { ...existing, stars } };
    });
    setError("");
  }, []);

  const updatePosition = useCallback(async (key: string, preferredPosition: PlayerPosition) => {
    await savePlayerPosition(key, preferredPosition);
    setDb((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      return { ...prev, [key]: { ...existing, preferredPosition } };
    });
    setError("");
  }, []);

  const removePlayer = useCallback(async (key: string) => {
    await deletePlayer(key);
    setDb((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setError("");
  }, []);

  const importDatabase = useCallback(async (incoming: PlayerDatabase) => {
    const next = await importPlayerDatabase(incoming);
    setDb(next);
    setError("");
  }, []);

  return { db, loaded, error, rateMany, updateStars, updatePosition, removePlayer, importDatabase };
}

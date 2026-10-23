import { useCallback, useEffect, useState } from "react";
import type { StatsSummary } from "../types/player";
import { loadStats } from "../utils/matchApi";

function getDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function useMatchStats() {
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [statsError, setStatsError] = useState("");
  const [statsStartDate, setStatsStartDate] = useState(() => getDateInputValue(new Date()));
  const [statsEndDate, setStatsEndDate] = useState(() => getDateInputValue(new Date()));

  const refreshStats = useCallback(async () => {
    if (!statsStartDate || !statsEndDate || statsStartDate > statsEndDate) return;
    try {
      const result = await loadStats(statsStartDate, statsEndDate);
      if (!Array.isArray(result.scorers) || !Array.isArray(result.assists) || typeof result.totalMatches !== "number") {
        throw new Error("A resposta da API de estatisticas esta desatualizada.");
      }
      setStats(result);
      setStatsError("");
    } catch (error) {
      console.error("Nao foi possivel carregar as estatisticas", error);
      setStatsError("Nao foi possivel carregar as estatisticas. Verifique se a migracao do banco foi aplicada e a API esta atualizada.");
    }
  }, [statsEndDate, statsStartDate]);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- refetches stats whenever the date range changes
    void refreshStats();
  }, [refreshStats]);

  return { stats, statsError, statsStartDate, setStatsStartDate, statsEndDate, setStatsEndDate, refreshStats };
}

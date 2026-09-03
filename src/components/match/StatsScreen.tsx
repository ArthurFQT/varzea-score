import type { StatsSummary } from "../../types/player";

interface StatsScreenProps {
  stats: StatsSummary | null;
  period: "day" | "month";
  onPeriodChange: (period: "day" | "month") => void;
  onRefresh: () => void;
}

export function StatsScreen({ stats, period, onPeriodChange, onRefresh }: StatsScreenProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => onPeriodChange("day")}
          className={`rounded-lg border px-3 py-3 text-sm ${period === "day" ? "border-emerald-500 bg-emerald-500 text-zinc-950" : "border-zinc-800 bg-zinc-950 text-zinc-300"}`}
        >
          Dia
        </button>
        <button
          onClick={() => onPeriodChange("month")}
          className={`rounded-lg border px-3 py-3 text-sm ${period === "month" ? "border-emerald-500 bg-emerald-500 text-zinc-950" : "border-zinc-800 bg-zinc-950 text-zinc-300"}`}
        >
          Mes
        </button>
      </div>

      <button onClick={onRefresh} className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-3 text-sm text-zinc-300">
        Atualizar stats
      </button>

      {stats && (
        <div className="grid gap-2 text-sm">
          <Stat label="Jogos" value={stats.totalMatches} />
          <Stat label="Finalizados" value={stats.finishedMatches} />
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
            <span className="block text-zinc-500 text-xs">Artilharia</span>
            {stats.scorers.length === 0 ? (
              <span>-</span>
            ) : (
              <div className="mt-2 space-y-1">
                {stats.scorers.map((scorer) => (
                  <div key={scorer.playerKey || scorer.name} className="flex justify-between gap-3">
                    <span className="truncate">{scorer.name}</span>
                    <span>{scorer.goals}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
      <span className="block text-zinc-500 text-xs">{label}</span>
      <strong className="text-2xl">{value}</strong>
    </div>
  );
}

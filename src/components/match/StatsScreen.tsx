import { CalendarDays, ChevronDown, ChevronUp, Medal, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";
import type { StatsSummary } from "../../types/player";
import { Alert } from "../ui/Alert";

interface StatsScreenProps {
  stats: StatsSummary | null;
  startDate: string;
  endDate: string;
  error?: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onRefresh: () => void;
}

export function StatsScreen({ stats, startDate, endDate, error = "", onStartDateChange, onEndDateChange, onRefresh }: StatsScreenProps) {
  const [showAllScorers, setShowAllScorers] = useState(false);
  const [showAllAssists, setShowAllAssists] = useState(false);
  const invalidRange = !startDate || !endDate || startDate > endDate;

  return (
    <div className="space-y-4">
      <section className="app-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <CalendarDays size={17} className="text-emerald-400" />
          <h3 className="text-sm font-bold">Período das estatísticas</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-zinc-500">
            De
            <input type="date" value={startDate} max={endDate || undefined} onChange={(event) => onStartDateChange(event.target.value)} className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-3 text-sm text-zinc-100" />
          </label>
          <label className="text-xs text-zinc-500">
            Até
            <input type="date" value={endDate} min={startDate || undefined} onChange={(event) => onEndDateChange(event.target.value)} className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-3 text-sm text-zinc-100" />
          </label>
        </div>
        <button disabled={invalidRange} onClick={onRefresh} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/70 px-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40">
          <RefreshCw size={15} /> Aplicar período
        </button>
        {invalidRange && <p role="alert" className="mt-2 text-xs text-rose-300">A data inicial deve ser igual ou anterior à data final.</p>}
      </section>

      {error && <Alert tone="warning">{error}</Alert>}
      {stats && (
        <div className="space-y-4">
          <section className="app-card flex items-center justify-between rounded-2xl p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Jogos no período</p>
              <strong className="mt-1 block text-4xl font-black tabular-nums text-zinc-100">{stats.totalMatches}</strong>
            </div>
            <div className="grid size-12 place-items-center rounded-xl bg-emerald-500/10 text-emerald-300">
              <Sparkles size={22} />
            </div>
          </section>
          <Ranking title="Artilharia" unit="gols" entries={stats.scorers.map((item) => ({ key: item.playerKey || item.name, name: item.name, value: item.goals }))} showAll={showAllScorers} onToggle={() => setShowAllScorers((shown) => !shown)} />
          <Ranking title="Assistências" unit="assist." entries={stats.assists.map((item) => ({ key: item.playerKey, name: item.name, value: item.assists }))} showAll={showAllAssists} onToggle={() => setShowAllAssists((shown) => !shown)} />
        </div>
      )}
    </div>
  );
}

interface RankingEntry {
  key: string;
  name: string;
  value: number;
}

function Ranking({ title, unit, entries, showAll, onToggle }: { title: string; unit: string; entries: RankingEntry[]; showAll: boolean; onToggle: () => void }) {
  const topThree = entries.slice(0, 3);
  return (
    <section className="app-card rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <Medal size={17} className="text-amber-300" />
        <h3 className="text-sm font-bold">{title}</h3>
      </div>
      {entries.length === 0 ? (
        <p className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-500">Ainda não há registros neste período.</p>
      ) : (
        <>
          <div className="grid grid-cols-3 items-end gap-2">
            {[topThree[1], topThree[0], topThree[2]].map((entry, podiumIndex) => {
              if (!entry) return <div key={`empty-${podiumIndex}`} />;
              const place = podiumIndex === 1 ? 1 : podiumIndex === 0 ? 2 : 3;
              const accent = place === 1 ? "border-amber-400/40 bg-amber-400/10 text-amber-200" : place === 2 ? "border-zinc-500/40 bg-zinc-400/10 text-zinc-200" : "border-orange-700/40 bg-orange-700/10 text-orange-200";
              return (
                <div key={entry.key} className={`rounded-xl border p-3 text-center ${place === 1 ? "min-h-32" : "min-h-28"} ${accent}`}>
                  <span className="mx-auto mb-2 grid size-7 place-items-center rounded-full bg-black/20 text-xs font-black">{place}</span>
                  <p className="truncate text-xs font-bold">{entry.name}</p>
                  <strong className="mt-1 block text-2xl font-black tabular-nums">{entry.value}</strong>
                  <span className="text-[10px] opacity-70">{unit}</span>
                </div>
              );
            })}
          </div>
          {entries.length > 3 && (
            <button onClick={onToggle} className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg text-xs font-semibold text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100">
              {showAll ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {showAll ? "Mostrar somente o pódio" : `Exibir restante (${entries.length - 3})`}
            </button>
          )}
          {showAll && entries.length > 3 && (
            <ol start={4} className="mt-2 divide-y divide-zinc-800/80 rounded-xl border border-zinc-800 bg-zinc-950/50 px-3">
              {entries.slice(3).map((entry, index) => (
                <li key={entry.key} className="flex min-h-11 items-center justify-between gap-3 text-sm">
                  <span className="truncate text-zinc-300"><span className="mr-3 font-mono text-xs text-zinc-500">{index + 4}º</span>{entry.name}</span>
                  <strong className="shrink-0 tabular-nums text-zinc-200">{entry.value} <span className="text-[10px] font-normal text-zinc-500">{unit}</span></strong>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}

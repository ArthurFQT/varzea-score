import { CalendarDays, Medal, RefreshCw, Sparkles } from "lucide-react";
import type { StatsSummary } from "../../types/player";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Podium } from "../ui/Podium";
import { SectionHeader } from "../ui/SectionHeader";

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
  const invalidRange = !startDate || !endDate || startDate > endDate;

  return (
    <div className="anim-fade-up space-y-4">
      <Card>
        <SectionHeader icon={CalendarDays} title="Período das estatísticas" />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-xs text-zinc-500">
            De
            <input type="date" value={startDate} max={endDate || undefined} onChange={(event) => onStartDateChange(event.target.value)} className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-3 text-sm text-zinc-100" />
          </label>
          <label className="text-xs text-zinc-500">
            Até
            <input type="date" value={endDate} min={startDate || undefined} onChange={(event) => onEndDateChange(event.target.value)} className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-3 text-sm text-zinc-100" />
          </label>
        </div>
        <Button variant="secondary" fullWidth disabled={invalidRange} onClick={onRefresh} className="mt-3">
          <RefreshCw size={15} /> Aplicar período
        </Button>
        {invalidRange && <p role="alert" className="mt-2 text-xs text-rose-300">A data inicial deve ser igual ou anterior à data final.</p>}
      </Card>

      {error && <Alert tone="warning">{error}</Alert>}
      {stats && (
        <div className="anim-fade-up space-y-4">
          <Card className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Jogos no período</p>
              <strong className="mt-1 block text-4xl font-black tabular-nums text-zinc-100">{stats.totalMatches}</strong>
            </div>
            <div className="grid size-12 place-items-center rounded-xl bg-emerald-500/10 text-emerald-300">
              <Sparkles size={22} />
            </div>
          </Card>
          <Podium
            icon={Medal}
            title="Artilharia"
            unit="gols"
            entries={stats.scorers.map((item) => ({ key: item.playerKey || item.name, name: item.name, value: item.goals }))}
          />
          <Podium
            icon={Medal}
            title="Assistências"
            unit="assist."
            entries={stats.assists.map((item) => ({ key: item.playerKey, name: item.name, value: item.assists }))}
          />
        </div>
      )}
    </div>
  );
}

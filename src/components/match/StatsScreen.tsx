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
          <label className="text-xs text-[var(--ink-soft)]">
            De
            <input type="date" value={startDate} max={endDate || undefined} onChange={(event) => onStartDateChange(event.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-3 text-sm text-[var(--ink)]" />
          </label>
          <label className="text-xs text-[var(--ink-soft)]">
            Até
            <input type="date" value={endDate} min={startDate || undefined} onChange={(event) => onEndDateChange(event.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-3 text-sm text-[var(--ink)]" />
          </label>
        </div>
        <div className="chalk-divider mt-3 pt-3">
          <Button variant="secondary" fullWidth disabled={invalidRange} onClick={onRefresh}>
            <RefreshCw size={15} /> Aplicar período
          </Button>
          {invalidRange && <p role="alert" className="mt-2 text-xs text-[var(--danger)]">A data inicial deve ser igual ou anterior à data final.</p>}
        </div>
      </Card>

      {error && <Alert tone="warning">{error}</Alert>}
      {stats && (
        <div className="anim-fade-up space-y-4">
          <Card variant="pennant" className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-soft)]">Jogos no período</p>
              <strong className="mt-1 block font-[var(--font-display)] text-5xl font-bold tabular-nums text-[var(--ink)]">{stats.totalMatches}</strong>
            </div>
            <div className="grid size-12 place-items-center rounded-xl bg-[var(--brand)]/10 text-[var(--brand)]">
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

import { CalendarDays, Clock3, Trophy } from "lucide-react";

export function TournamentHeader({
  durationMinutes,
  finalDurationMinutes,
}: {
  durationMinutes: number;
  finalDurationMinutes: number;
}) {
  return (
    <section className="app-card anim-fade-up rounded-2xl bg-linear-to-br from-[var(--brand)]/15 via-[var(--surface)] to-[var(--bg)] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Trophy className="mt-0.5 shrink-0 text-[var(--brand)]" size={21} />
        <div>
          <h2 className="font-[var(--font-display)] text-xl font-semibold">1º Torneio dos Peladeiros de Cristo 2026</h2>
          <p className="mt-1 text-xs text-[var(--ink-soft)]">4 times · 5 jogadores · todos contra todos · os 2 melhores fazem a final</p>
        </div>
      </div>
      <div className="anim-stagger mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-[var(--bg)]/80 p-2">
          <Clock3 className="mx-auto mb-1 text-[var(--brand)]" size={16} />
          <strong className="block text-sm">{durationMinutes} min</strong>
          <span className="text-[10px] text-[var(--ink-soft)]">classificatoria</span>
        </div>
        <div className="rounded-lg bg-[var(--bg)]/80 p-2">
          <Trophy className="mx-auto mb-1 text-[var(--accent)]" size={16} />
          <strong className="block text-sm">{finalDurationMinutes} min</strong>
          <span className="text-[10px] text-[var(--ink-soft)]">grande final</span>
        </div>
        <div className="rounded-lg bg-[var(--bg)]/80 p-2">
          <CalendarDays className="mx-auto mb-1 text-[var(--info)]" size={16} />
          <strong className="block text-sm">2 horas</strong>
          <span className="text-[10px] text-[var(--ink-soft)]">cronograma</span>
        </div>
      </div>
    </section>
  );
}

import { CalendarDays, Clock3, Trophy } from "lucide-react";

export function TournamentHeader({
  durationMinutes,
  finalDurationMinutes,
}: {
  durationMinutes: number;
  finalDurationMinutes: number;
}) {
  return (
    <section className="app-card anim-fade-up rounded-2xl bg-linear-to-br from-emerald-950/70 via-zinc-900 to-zinc-950 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Trophy className="mt-0.5 shrink-0 text-emerald-400" size={21} />
        <div>
          <h2 className="font-bold">1º Torneio dos Peladeiros de Cristo 2026</h2>
          <p className="mt-1 text-xs text-zinc-400">4 times · 5 jogadores · todos contra todos · os 2 melhores fazem a final</p>
        </div>
      </div>
      <div className="anim-stagger mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-zinc-950/80 p-2">
          <Clock3 className="mx-auto mb-1 text-emerald-400" size={16} />
          <strong className="block text-sm">{durationMinutes} min</strong>
          <span className="text-[10px] text-zinc-500">classificatoria</span>
        </div>
        <div className="rounded-lg bg-zinc-950/80 p-2">
          <Trophy className="mx-auto mb-1 text-amber-300" size={16} />
          <strong className="block text-sm">{finalDurationMinutes} min</strong>
          <span className="text-[10px] text-zinc-500">grande final</span>
        </div>
        <div className="rounded-lg bg-zinc-950/80 p-2">
          <CalendarDays className="mx-auto mb-1 text-sky-300" size={16} />
          <strong className="block text-sm">2 horas</strong>
          <span className="text-[10px] text-zinc-500">cronograma</span>
        </div>
      </div>
    </section>
  );
}

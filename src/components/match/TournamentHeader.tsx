import { CalendarDays, Clock3, Trophy } from "lucide-react";

export function TournamentHeader({
  durationMinutes,
  finalDurationMinutes,
  teamCount,
  legs,
  finalStage,
}: {
  durationMinutes: number;
  finalDurationMinutes: number;
  /** Resumo do formato de verdade, que agora varia. */
  teamCount: number;
  legs: "single" | "double";
  finalStage: "none" | "final" | "semis";
}) {
  return (
    <section className="app-card shape-pennant anim-fade-up p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Trophy className="mt-0.5 shrink-0 text-[var(--brand)]" size={21} />
        <div>
          <h2 className="font-[var(--font-display)] text-2xl font-bold uppercase tracking-tight">Torneio</h2>
          <p className="mt-1 text-xs text-[var(--ink-soft)]">
            {teamCount} times · todos contra todos
            {legs === "double" ? " em ida e volta" : ""}
            {finalStage === "semis" ? " · semifinal e final" : finalStage === "final" ? " · os 2 melhores fazem a final" : " · sem mata-mata"}
          </p>
        </div>
      </div>
      <div className="chalk-divider anim-stagger mt-4 grid grid-cols-3 gap-2 pt-4 text-center">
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

import type { DayStanding } from "../../utils/dayResults";

interface ChampionHeroProps {
  standings: DayStanding[];
}

function StatBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 py-3 text-center">
      <strong className="block font-[var(--font-display)] text-3xl font-bold tabular-nums text-[var(--ink)]">{value}</strong>
      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-soft)]">{label}</span>
    </div>
  );
}

export function ChampionHero({ standings }: ChampionHeroProps) {
  const champion = standings[0];

  if (!champion) {
    return (
      <section
        className="anim-fade-up overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
        style={{ clipPath: "polygon(0 0,100% 0,100% calc(100% - 28px),calc(100% - 28px) 100%,0 100%)" }}
      >
        <div className="bg-[var(--bg)] px-5 py-2.5 [clip-path:polygon(0_0,100%_0,92%_100%,0_100%)]">
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--ink-soft)]">Campeão do dia</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-sm text-[var(--ink-soft)]">
            Nenhuma partida finalizada ainda. O campeão do dia aparece aqui assim que a primeira partida terminar.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="anim-fade-up overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
      style={{ clipPath: "polygon(0 0,100% 0,100% calc(100% - 28px),calc(100% - 28px) 100%,0 100%)" }}
    >
      <div className="bg-[var(--brand)] px-5 py-2.5 [clip-path:polygon(0_0,100%_0,92%_100%,0_100%)]">
        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--brand-ink)]">Campeão do dia</p>
      </div>
      <div className="p-5 sm:p-6">
        <h2 className="font-[var(--font-display)] text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">{champion.team.name}</h2>
        <div className="mt-2 h-1 w-16 rounded-full bg-[var(--brand)]" />
        <div className="mt-5 grid grid-cols-3 gap-2">
          <StatBlock value={champion.wins} label="Vitórias" />
          <StatBlock value={champion.draws} label="Empates" />
          <StatBlock value={champion.losses} label="Derrotas" />
        </div>
      </div>
    </section>
  );
}

import type { DayStanding } from "../../utils/dayResults";

interface ChampionHeroProps {
  standings: DayStanding[];
}

function StatBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 py-3 text-center">
      <strong className="block text-2xl font-black tabular-nums text-zinc-100">{value}</strong>
      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">{label}</span>
    </div>
  );
}

export function ChampionHero({ standings }: ChampionHeroProps) {
  const champion = standings[0];

  if (!champion) {
    return (
      <section className="app-card anim-fade-up overflow-hidden rounded-2xl">
        <div className="bg-zinc-800 px-5 py-2.5 [clip-path:polygon(0_0,100%_0,92%_100%,0_100%)]">
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-zinc-400">Campeão do dia</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-sm text-zinc-500">
            Nenhuma partida finalizada ainda. O campeão do dia aparece aqui assim que a primeira partida terminar.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="app-card anim-fade-up overflow-hidden rounded-2xl">
      <div className="bg-emerald-500 px-5 py-2.5 [clip-path:polygon(0_0,100%_0,92%_100%,0_100%)]">
        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-zinc-950">Campeão do dia</p>
      </div>
      <div className="p-5 sm:p-6">
        <h2 className="text-3xl font-black tracking-tight text-zinc-100 sm:text-4xl">{champion.team.name}</h2>
        <div className="mt-2 h-1 w-16 rounded-full bg-emerald-500" />
        <div className="mt-5 grid grid-cols-3 gap-2">
          <StatBlock value={champion.wins} label="Vitórias" />
          <StatBlock value={champion.draws} label="Empates" />
          <StatBlock value={champion.losses} label="Derrotas" />
        </div>
      </div>
    </section>
  );
}

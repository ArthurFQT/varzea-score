import { Trophy } from "lucide-react";
import type { DayStanding } from "../../utils/dayResults";

interface ChampionHeroProps {
  standings: DayStanding[];
}

export function ChampionHero({ standings }: ChampionHeroProps) {
  const champion = standings[0];

  if (!champion) {
    return (
      <section className="app-card anim-fade-up rounded-2xl bg-linear-to-br from-emerald-950/70 via-zinc-900 to-zinc-950 p-5 text-center sm:p-6">
        <Trophy className="mx-auto mb-2 text-zinc-600" size={28} />
        <p className="text-sm text-zinc-400">Nenhuma partida finalizada ainda. O campeão do dia aparece aqui assim que a primeira partida terminar.</p>
      </section>
    );
  }

  return (
    <section className="app-card anim-fade-up relative overflow-hidden rounded-2xl bg-linear-to-br from-emerald-950/70 via-zinc-900 to-zinc-950 p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="relative">
        <Trophy className="mx-auto mb-2 text-amber-300" size={32} />
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">Campeão do dia</p>
        <h2 className="mt-1 text-3xl font-black tracking-tight text-zinc-100">{champion.team.name}</h2>
        <p className="mt-2 text-sm text-zinc-400">
          {champion.wins} vitória{champion.wins === 1 ? "" : "s"} · {champion.draws} empate{champion.draws === 1 ? "" : "s"} ·{" "}
          {champion.losses} derrota{champion.losses === 1 ? "" : "s"}
        </p>
      </div>
    </section>
  );
}

import type { Club } from "../../types/club";
import type { Team } from "../../types/player";
import type { DayStanding } from "../../utils/dayResults";
import { ClubCrest } from "../clubs/ClubCrest";

interface ChampionHeroProps {
  standings: DayStanding[];
  teams?: Team[];
  clubs?: Club[];
}

function StatBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 py-3 text-center">
      <strong className="block font-[var(--font-display)] text-3xl font-bold tabular-nums text-[var(--ink)]">{value}</strong>
      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-soft)]">{label}</span>
    </div>
  );
}

export function ChampionHero({ standings, teams = [], clubs = [] }: ChampionHeroProps) {
  const champion = standings[0];
  const runnerUp = standings[1];

  const clubOf = (teamId?: string) => {
    const clubId = teams.find((team) => team.id === teamId)?.clubId;
    return clubs.find((club) => club.id === clubId) ?? null;
  };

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
        <div className="flex items-center gap-4">
          <ClubCrest club={clubOf(champion.team.id)} size={64} />
          <h2 className="min-w-0 font-[var(--font-display)] text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
            {champion.team.name}
          </h2>
        </div>
        <div className="mt-2 h-1 w-16 rounded-full bg-[var(--brand)]" />
        <div className="mt-5 grid grid-cols-3 gap-2">
          <StatBlock value={champion.wins} label="Vitórias" />
          <StatBlock value={champion.draws} label="Empates" />
          <StatBlock value={champion.losses} label="Derrotas" />
        </div>

        {runnerUp && (
          <div className="chalk-divider mt-5 flex items-center gap-3 pt-4">
            <ClubCrest club={clubOf(runnerUp.team.id)} size={32} />
            <span className="min-w-0 flex-1 truncate">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--ink-soft)]">Vice-campeão</span>
              <span className="block truncate font-semibold text-[var(--ink)]">{runnerUp.team.name}</span>
            </span>
            <span className="shrink-0 font-[var(--font-mono)] text-sm text-[var(--ink-soft)]">
              {runnerUp.wins}V {runnerUp.draws}E {runnerUp.losses}D
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

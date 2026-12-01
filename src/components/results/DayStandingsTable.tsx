import { ListOrdered } from "lucide-react";
import type { Club } from "../../types/club";
import type { Team } from "../../types/player";
import { ClubCrest } from "../clubs/ClubCrest";
import type { DayStanding } from "../../utils/dayResults";
import { teamColorFor } from "../../utils/teamColors";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";

interface DayStandingsTableProps {
  standings: DayStanding[];
  teams: Team[];
  clubs?: Club[];
}

export function DayStandingsTable({ standings, teams, clubs = [] }: DayStandingsTableProps) {
  if (standings.length === 0) return null;

  return (
    <Card className="anim-fade-up">
      <SectionHeader icon={ListOrdered} title="Classificação do dia" />
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[460px] text-left text-xs">
          <thead className="text-[var(--ink-soft)]">
            <tr>
              <th className="pb-2">#</th><th className="pb-2">Time</th><th className="pb-2 text-center">J</th>
              <th className="pb-2 text-center">V</th><th className="pb-2 text-center">E</th><th className="pb-2 text-center">D</th>
              <th className="pb-2 text-center">GP</th><th className="pb-2 text-center">GC</th><th className="pb-2 text-center">SG</th>
            </tr>
          </thead>
          <tbody className="anim-stagger">
            {standings.map((standing, index) => {
              const teamIndex = teams.findIndex((team) => team.id === standing.team.id);
              const color = teamColorFor(standing.team.color, teamIndex < 0 ? index : teamIndex);
              const clubId = teams.find((team) => team.id === standing.team.id)?.clubId;
              const club = clubs.find((candidate) => candidate.id === clubId) ?? null;
              return (
                <tr key={standing.team.id} className={`border-t border-[var(--border)] ${index === 0 ? "bg-[var(--brand)]/5" : ""}`}>
                  <td className="py-2">
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`size-2.5 rounded-full ${color.chipBg} ${color.chipRing}`} aria-hidden="true" />
                      <span className="font-bold text-[var(--ink)]">{index + 1}º</span>
                    </span>
                  </td>
                  <td className={`max-w-28 py-2 font-bold ${color.text}`}>
                    <span className="flex items-center gap-2">
                      {clubs.length > 0 && <ClubCrest club={club} size={20} />}
                      <span className="truncate">{standing.team.name}</span>
                    </span>
                  </td>
                  <td className="py-2 text-center">{standing.matchesPlayed}</td><td className="py-2 text-center">{standing.wins}</td>
                  <td className="py-2 text-center">{standing.draws}</td><td className="py-2 text-center">{standing.losses}</td>
                  <td className="py-2 text-center">{standing.goalsFor}</td><td className="py-2 text-center">{standing.goalsAgainst}</td>
                  <td className="py-2 text-center font-bold text-[var(--ink)]">{standing.goalDifference}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[10px] text-[var(--ink-soft)]">1º lugar é o campeão do dia · Desempate: saldo de gols, depois gols marcados.</p>
    </Card>
  );
}

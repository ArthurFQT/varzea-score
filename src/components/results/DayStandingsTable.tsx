import { ListOrdered } from "lucide-react";
import type { DayStanding } from "../../utils/dayResults";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";

export function DayStandingsTable({ standings }: { standings: DayStanding[] }) {
  if (standings.length === 0) return null;

  return (
    <Card className="anim-fade-up">
      <SectionHeader icon={ListOrdered} title="Classificação do dia" />
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[460px] text-left text-xs">
          <thead className="text-zinc-500">
            <tr>
              <th className="pb-2">#</th><th className="pb-2">Time</th><th className="pb-2 text-center">J</th>
              <th className="pb-2 text-center">V</th><th className="pb-2 text-center">E</th><th className="pb-2 text-center">D</th>
              <th className="pb-2 text-center">GP</th><th className="pb-2 text-center">GC</th><th className="pb-2 text-center">SG</th>
            </tr>
          </thead>
          <tbody className="anim-stagger">
            {standings.map((standing, index) => (
              <tr key={standing.team.id} className={`border-t border-zinc-800 ${index === 0 ? "bg-emerald-500/5" : ""}`}>
                <td className="py-2 font-bold text-emerald-400">{index + 1}º</td>
                <td className="max-w-28 truncate py-2 font-medium">{standing.team.name}</td>
                <td className="py-2 text-center">{standing.matchesPlayed}</td><td className="py-2 text-center">{standing.wins}</td>
                <td className="py-2 text-center">{standing.draws}</td><td className="py-2 text-center">{standing.losses}</td>
                <td className="py-2 text-center">{standing.goalsFor}</td><td className="py-2 text-center">{standing.goalsAgainst}</td>
                <td className="py-2 text-center font-bold">{standing.goalDifference}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[10px] text-zinc-500">
        <span className="text-emerald-400">●</span> campeão do dia · Desempate: saldo de gols, depois gols marcados.
      </p>
    </Card>
  );
}

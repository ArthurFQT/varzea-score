import { ListOrdered } from "lucide-react";
import type { TournamentStanding } from "../../utils/tournament";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";

export function TournamentStandings({ standings }: { standings: TournamentStanding[] }) {
  return (
    <Card className="anim-fade-up">
      <SectionHeader icon={ListOrdered} title="Classificacao" />
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[460px] text-left text-xs">
          <thead className="text-[var(--ink-soft)]">
            <tr>
              <th className="pb-2">#</th><th className="pb-2">Time</th><th className="pb-2 text-center">J</th>
              <th className="pb-2 text-center">V</th><th className="pb-2 text-center">E</th><th className="pb-2 text-center">D</th>
              <th className="pb-2 text-center">GP</th><th className="pb-2 text-center">SG</th><th className="pb-2 text-center">Pts</th>
            </tr>
          </thead>
          <tbody className="anim-stagger">
            {standings.map((standing) => (
              <tr
                key={standing.team.id}
                className={`border-t border-[var(--border)] ${standing.position <= 2 ? "bg-[var(--brand)]/5" : ""}`}
              >
                <td className="py-2 font-[var(--font-mono)] font-bold text-[var(--brand)]">{standing.position}º</td>
                <td className="max-w-28 truncate py-2 font-medium">{standing.team.name}</td>
                <td className="py-2 text-center font-[var(--font-mono)]">{standing.played}</td><td className="py-2 text-center font-[var(--font-mono)]">{standing.wins}</td>
                <td className="py-2 text-center font-[var(--font-mono)]">{standing.draws}</td><td className="py-2 text-center font-[var(--font-mono)]">{standing.losses}</td>
                <td className="py-2 text-center font-[var(--font-mono)]">{standing.goalsFor}</td><td className="py-2 text-center font-[var(--font-mono)]">{standing.goalDifference}</td>
                <td className="py-2 text-center font-[var(--font-mono)] font-bold">{standing.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[10px] text-[var(--ink-soft)]">
        <span className="text-[var(--brand)]">●</span> classificado para a final · Desempate: saldo de gols, gols marcados e confronto direto.
      </p>
    </Card>
  );
}

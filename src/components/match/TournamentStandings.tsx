import type { TournamentStanding } from "../../utils/tournament";

export function TournamentStandings({ standings }: { standings: TournamentStanding[] }) {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <h3 className="mb-3 text-sm font-semibold">Classificacao</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px] text-left text-xs">
          <thead className="text-zinc-500">
            <tr>
              <th className="pb-2">#</th><th className="pb-2">Time</th><th className="pb-2 text-center">J</th>
              <th className="pb-2 text-center">V</th><th className="pb-2 text-center">E</th><th className="pb-2 text-center">D</th>
              <th className="pb-2 text-center">GP</th><th className="pb-2 text-center">SG</th><th className="pb-2 text-center">Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((standing) => (
              <tr key={standing.team.id} className="border-t border-zinc-800">
                <td className="py-2 font-bold text-emerald-400">{standing.position}º</td>
                <td className="max-w-28 truncate py-2 font-medium">{standing.team.name}</td>
                <td className="py-2 text-center">{standing.played}</td><td className="py-2 text-center">{standing.wins}</td>
                <td className="py-2 text-center">{standing.draws}</td><td className="py-2 text-center">{standing.losses}</td>
                <td className="py-2 text-center">{standing.goalsFor}</td><td className="py-2 text-center">{standing.goalDifference}</td>
                <td className="py-2 text-center font-bold">{standing.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[10px] text-zinc-500">Desempate: saldo de gols, gols marcados e confronto direto.</p>
    </section>
  );
}

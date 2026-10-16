import type { MatchRecord, Team } from "../../types/player";
import type { TournamentFixture, TournamentStanding } from "../../utils/tournament";

interface TournamentFixtureListProps {
  fixtures: TournamentFixture[];
  selectedTeams: Team[];
  standings: TournamentStanding[];
  matchesByFixture: Record<string, MatchRecord>;
  allClassificationFinished: boolean;
  hasUnfinishedMatch: boolean;
  drawEventId: string | null;
  goalLimit: number;
  onStart: (fixture: TournamentFixture) => void;
  onOpenMatch: (match: MatchRecord) => void;
}

export function TournamentFixtureList({
  fixtures,
  selectedTeams,
  standings,
  matchesByFixture,
  allClassificationFinished,
  hasUnfinishedMatch,
  drawEventId,
  goalLimit,
  onStart,
  onOpenMatch,
}: TournamentFixtureListProps) {
  const finalParticipants = standings.slice(0, 2);
  const finalFixture = fixtures.find((fixture) => fixture.isFinal);
  const finalMatch = finalFixture ? matchesByFixture[finalFixture.id] : undefined;
  const nextFixture = fixtures.filter((fixture) => !fixture.isFinal).find((fixture) => !matchesByFixture[fixture.id]);
  const finalWinner = finalMatch?.status === "finished"
    ? finalMatch.homeScore > finalMatch.awayScore
      ? finalParticipants[0]?.team.name
      : finalMatch.awayScore > finalMatch.homeScore
        ? finalParticipants[1]?.team.name
        : null
    : null;

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <h3 className="mb-3 text-sm font-semibold">Tabela de jogos</h3>
      {finalMatch?.status === "finished" && (
        <p className="mb-3 rounded-lg bg-amber-950/40 p-3 text-sm font-semibold text-amber-200">
          {finalWinner ? `Campeao: ${finalWinner}` : "Grande final encerrada empatada."}
        </p>
      )}
      <div className="space-y-2">
        {fixtures.map((fixture) => {
          const savedMatch = matchesByFixture[fixture.id];
          const homeTeam = fixture.isFinal ? finalParticipants[0]?.team : selectedTeams.find((team) => team.id === fixture.homeTeamId);
          const awayTeam = fixture.isFinal ? finalParticipants[1]?.team : selectedTeams.find((team) => team.id === fixture.awayTeamId);
          const isNext = fixture.isFinal ? allClassificationFinished && !finalMatch : fixture === nextFixture;
          const canStart = isNext && !savedMatch && !hasUnfinishedMatch && Boolean(drawEventId);
          return (
            <div key={fixture.id} className={`rounded-lg border p-3 ${fixture.isFinal ? "border-amber-900/70 bg-amber-950/20" : "border-zinc-800"}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] text-zinc-500">
                    {fixture.label} · {fixture.durationMinutes} min ou {goalLimit} gols
                  </div>
                  <div className="mt-1 truncate text-sm font-medium">
                    {fixture.isFinal
                      ? allClassificationFinished
                        ? `${homeTeam?.name || "1º"} × ${awayTeam?.name || "2º"}`
                        : "1º colocado × 2º colocado"
                      : `${homeTeam?.name} × ${awayTeam?.name}`}
                  </div>
                </div>
                {savedMatch ? (
                  <button onClick={() => onOpenMatch(savedMatch)} className="shrink-0 rounded-md bg-zinc-800 px-3 py-2 text-xs">
                    {savedMatch.status === "running" ? "Abrir placar" : `${savedMatch.homeScore} × ${savedMatch.awayScore}`}
                  </button>
                ) : canStart ? (
                  <button onClick={() => onStart(fixture)} className="shrink-0 rounded-md bg-emerald-500 px-3 py-2 text-xs font-semibold text-zinc-950">
                    Iniciar
                  </button>
                ) : (
                  <span className="shrink-0 text-xs text-zinc-600">Aguardando</span>
                )}
              </div>
              {savedMatch?.status === "finished" && <div className="mt-1 text-[10px] text-zinc-500">Partida concluida</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

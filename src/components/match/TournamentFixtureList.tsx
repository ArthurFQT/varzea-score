import { CalendarClock } from "lucide-react";
import type { MatchRecord, Team } from "../../types/player";
import type { TournamentFixture, TournamentStanding } from "../../utils/tournament";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";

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
    <Card className="anim-fade-up">
      <SectionHeader icon={CalendarClock} title="Tabela de jogos" />
      {finalMatch?.status === "finished" && (
        <p className="mb-3 mt-3 rounded-lg bg-[var(--accent)]/15 p-3 text-sm font-semibold text-[var(--accent)]">
          {finalWinner ? `Campeao: ${finalWinner}` : "Grande final encerrada empatada."}
        </p>
      )}
      <div className="anim-stagger mt-3 space-y-2">
        {fixtures.map((fixture) => {
          const savedMatch = matchesByFixture[fixture.id];
          const homeTeam = fixture.isFinal ? finalParticipants[0]?.team : selectedTeams.find((team) => team.id === fixture.homeTeamId);
          const awayTeam = fixture.isFinal ? finalParticipants[1]?.team : selectedTeams.find((team) => team.id === fixture.awayTeamId);
          const isNext = fixture.isFinal ? allClassificationFinished && !finalMatch : fixture === nextFixture;
          const canStart = isNext && !savedMatch && !hasUnfinishedMatch && Boolean(drawEventId);
          return (
            <div key={fixture.id} className={`rounded-lg border p-3 ${fixture.isFinal ? "border-[var(--accent)]/40 bg-[var(--accent)]/10" : "border-[var(--border)]"}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] text-[var(--ink-soft)]">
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
                  <Button variant="secondary" size="sm" onClick={() => onOpenMatch(savedMatch)} className="shrink-0">
                    {savedMatch.status === "running" ? (
                      "Abrir placar"
                    ) : (
                      <span className="font-[var(--font-mono)]">{`${savedMatch.homeScore} × ${savedMatch.awayScore}`}</span>
                    )}
                  </Button>
                ) : canStart ? (
                  <Button size="sm" onClick={() => onStart(fixture)} className="shrink-0">
                    Iniciar
                  </Button>
                ) : (
                  <Badge tone="scheduled" className="shrink-0">Aguardando</Badge>
                )}
              </div>
              {savedMatch?.status === "finished" && <div className="mt-1 text-[10px] text-[var(--ink-soft)]">Partida concluida</div>}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

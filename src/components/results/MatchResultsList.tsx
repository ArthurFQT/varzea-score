import { Goal } from "lucide-react";
import type { MatchRecord, Team } from "../../types/player";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";

interface MatchResultsListProps {
  matches: MatchRecord[];
  teams: Team[];
}

export function MatchResultsList({ matches, teams }: MatchResultsListProps) {
  if (matches.length === 0) return null;

  return (
    <Card className="anim-fade-up">
      <SectionHeader icon={Goal} title="Placar das partidas" />
      <div className="anim-stagger mt-3 space-y-2">
        {matches.map((match, index) => {
          const home = teams.find((team) => team.id === match.homeTeamId);
          const away = teams.find((team) => team.id === match.awayTeamId);
          return (
            <div key={match.id} className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">
                  #{matches.length - index} {home?.name || "Time"} {match.homeScore} x {match.awayScore} {away?.name || "Time"}
                </span>
                <Badge tone={match.status === "running" ? "live" : match.status === "finished" ? "finished" : "scheduled"}>
                  {match.status === "finished" ? "encerrada" : match.status === "running" ? "ao vivo" : "agendada"}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

import type { MatchRecord, Team } from "../../types/player";
import { Badge } from "../ui/Badge";

interface MatchHistoryScreenProps {
  matches: MatchRecord[];
  teams: Team[];
  selectedMatchId?: string;
  onSelectMatch: (match: MatchRecord) => void;
}

export function MatchHistoryScreen({ matches, teams, selectedMatchId, onSelectMatch }: MatchHistoryScreenProps) {
  if (matches.length === 0) {
    return <p className="text-sm text-[var(--ink-soft)]">Nenhuma partida registrada nesse sorteio.</p>;
  }

  return (
    <div className="anim-stagger space-y-2">
      {matches.map((match, index) => {
        const home = teams.find((team) => team.id === match.homeTeamId);
        const away = teams.find((team) => team.id === match.awayTeamId);
        const penaltyWinner = teams.find((team) => team.id === match.penaltyWinnerTeamId);
        const finishLabel = getFinishLabel(match, penaltyWinner?.name);
        return (
          <button
            key={match.id}
            type="button"
            onClick={() => onSelectMatch(match)}
            className={`w-full rounded-lg border px-3 py-3 text-left text-sm transition-colors ${
              match.id === selectedMatchId ? "border-[var(--brand)] bg-[var(--brand)]/10" : "border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface)]"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium">
                <span className="font-[var(--font-mono)] text-[var(--ink-soft)]">#{matches.length - index}</span> {home?.name || "Time"}{" "}
                <span className="font-[var(--font-mono)]">{match.homeScore} x {match.awayScore}</span> {away?.name || "Time"}
              </span>
              <Badge tone={match.status === "running" ? "live" : "neutral"}>{finishLabel}</Badge>
            </div>
            <span className="text-xs text-[var(--ink-soft)]/70">
              {match.ruleLimit} min ou {match.goalLimit} gols
              {match.allowPenalties ? " - penaltis opcional" : ""}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function getFinishLabel(match: MatchRecord, penaltyWinnerName?: string) {
  if (match.status !== "finished") return match.status === "running" ? "em jogo" : "agendada";
  if (match.finishReason === "goals") return "acabou por gols";
  if (match.finishReason === "time") return "acabou no tempo";
  if (match.finishReason === "penalties") return `penaltis: ${penaltyWinnerName || "vencedor"}`;
  if (match.finishReason === "draw_both_out") return "empate: sairam os dois";
  return "finalizada";
}

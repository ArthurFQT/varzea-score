import type { MatchRecord, Team } from "../../types/player";

interface MatchHistoryScreenProps {
  matches: MatchRecord[];
  teams: Team[];
  selectedMatchId?: string;
  onSelectMatch: (match: MatchRecord) => void;
}

export function MatchHistoryScreen({ matches, teams, selectedMatchId, onSelectMatch }: MatchHistoryScreenProps) {
  if (matches.length === 0) {
    return <p className="text-sm text-zinc-500">Nenhuma partida registrada nesse sorteio.</p>;
  }

  return (
    <div className="space-y-2">
      {matches.map((match, index) => {
        const home = teams.find((team) => team.id === match.homeTeamId);
        const away = teams.find((team) => team.id === match.awayTeamId);
        const penaltyWinner = teams.find((team) => team.id === match.penaltyWinnerTeamId);
        const finishLabel = getFinishLabel(match, penaltyWinner?.name);
        return (
          <button
            key={match.id}
            onClick={() => onSelectMatch(match)}
            className={`w-full text-left rounded-lg border px-3 py-3 text-sm ${
              match.id === selectedMatchId ? "border-emerald-600 bg-emerald-500/10" : "border-zinc-800 bg-zinc-950 hover:bg-zinc-800"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium">
                #{matches.length - index} {home?.name || "Time"} {match.homeScore} x {match.awayScore} {away?.name || "Time"}
              </span>
              <span className="text-xs text-zinc-500">{finishLabel}</span>
            </div>
            <span className="text-xs text-zinc-600">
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

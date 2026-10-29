import { Clock, Flag, ShieldQuestion, UsersRound } from "lucide-react";
import type { Team } from "../../types/player";
import { Button } from "../ui/Button";

interface TimeUpActionsProps {
  homeTeam?: Team;
  awayTeam?: Team;
  allowPenalties: boolean;
  isDraw: boolean;
  canDrawBothOut: boolean;
  tournamentMode: boolean;
  onFinishByTime: () => void;
  onDrawBothOut: () => void;
  onAddExtraTime: (minutes: number) => void;
  onPenaltyWinner: (teamId: string) => void;
}

export function TimeUpActions({
  homeTeam,
  awayTeam,
  allowPenalties,
  isDraw,
  canDrawBothOut,
  tournamentMode,
  onFinishByTime,
  onDrawBothOut,
  onAddExtraTime,
  onPenaltyWinner,
}: TimeUpActionsProps) {
  return (
    <div className="anim-sheet-in space-y-3 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-4">
      <div className="flex items-center gap-2 text-[var(--accent)]">
        <Clock size={16} />
        <strong className="text-sm">Tempo encerrado</strong>
      </div>

      <Button fullWidth onClick={onFinishByTime}>
        <Flag size={16} />
        Saiu, acaba
      </Button>

      {canDrawBothOut && (
        <Button variant="secondary" fullWidth onClick={onDrawBothOut}>
          <UsersRound size={16} />
          Empate: sai os dois
        </Button>
      )}

      {!tournamentMode && (
        <div className="grid grid-cols-3 gap-2">
          {[1, 3, 5].map((minutes) => (
            <Button key={minutes} variant="secondary" onClick={() => onAddExtraTime(minutes)}>
              +{minutes} min
            </Button>
          ))}
        </div>
      )}

      {allowPenalties && isDraw && homeTeam?.id && awayTeam?.id && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-[var(--ink-soft)]">
            <ShieldQuestion size={14} />
            Vencedor nos penaltis
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[homeTeam, awayTeam].map((team) => (
              <Button key={team.id} variant="secondary" onClick={() => onPenaltyWinner(team.id || "")}>
                {team.name}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

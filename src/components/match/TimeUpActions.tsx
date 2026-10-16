import { Clock, Flag, ShieldQuestion, UsersRound } from "lucide-react";
import type { Team } from "../../types/player";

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
    <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-3">
      <div className="flex items-center gap-2 text-amber-200">
        <Clock size={16} />
        <strong className="text-sm">Tempo encerrado</strong>
      </div>

      <button onClick={onFinishByTime} className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-bold text-zinc-950 hover:bg-emerald-400">
        <Flag size={16} />
        Saiu, acaba
      </button>

      {canDrawBothOut && (
        <button onClick={onDrawBothOut} className="w-full flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm font-bold text-zinc-200">
          <UsersRound size={16} />
          Empate: sai os dois
        </button>
      )}

      {!tournamentMode && (
        <div className="grid grid-cols-3 gap-2">
          {[1, 3, 5].map((minutes) => (
            <button key={minutes} onClick={() => onAddExtraTime(minutes)} className="rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-3 text-sm font-semibold text-zinc-200">
              +{minutes} min
            </button>
          ))}
        </div>
      )}

      {allowPenalties && isDraw && homeTeam?.id && awayTeam?.id && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <ShieldQuestion size={14} />
            Vencedor nos penaltis
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[homeTeam, awayTeam].map((team) => (
              <button key={team.id} onClick={() => onPenaltyWinner(team.id || "")} className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-3 text-sm font-semibold text-zinc-200">
                {team.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

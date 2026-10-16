import { Plus, Square } from "lucide-react";
import type { GoalRecord, MatchRecord, Team } from "../../types/player";
import { Alert } from "../ui/Alert";
import { SelectField } from "../ui/SelectField";
import { TimeUpActions } from "./TimeUpActions";

interface LiveMatchScreenProps {
  match: MatchRecord | null;
  homeTeam?: Team;
  awayTeam?: Team;
  scoringTeamId: string;
  scorerKey: string;
  scorerOptions: { key: string; name: string }[];
  timeLabel: string;
  isTimeUp: boolean;
  totalTeams: number;
  isTournamentMatch?: boolean;
  onScoringTeamChange: (teamId: string) => void;
  onScorerChange: (playerKey: string) => void;
  onGoal: () => void;
  onFinish: () => void;
  onFinishByTime: () => void;
  onDrawBothOut: () => void;
  onAddExtraTime: (minutes: number) => void;
  onPenaltyWinner: (teamId: string) => void;
  onRemoveGoal: (goalId: string) => void;
}

export function LiveMatchScreen({
  match,
  homeTeam,
  awayTeam,
  scoringTeamId,
  scorerKey,
  scorerOptions,
  timeLabel,
  isTimeUp,
  totalTeams,
  isTournamentMatch = false,
  onScoringTeamChange,
  onScorerChange,
  onGoal,
  onFinish,
  onFinishByTime,
  onDrawBothOut,
  onAddExtraTime,
  onPenaltyWinner,
  onRemoveGoal,
}: LiveMatchScreenProps) {
  if (!match) {
    return <Alert>Nenhuma partida iniciada ainda.</Alert>;
  }

  const goals = match.goals || [];
  const scoringTeamOptions = [homeTeam, awayTeam].filter(Boolean).map((team) => ({
    label: team?.name || "Time",
    value: team?.id || "",
  }));
  const scorerSelectOptions = [
    { label: "Sem artilheiro", value: "" },
    ...scorerOptions.map((player) => ({ label: player.name, value: player.key })),
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-3">
        <div className="text-center">
          <div className="text-xs text-zinc-500">{timeLabel} ou {match.goalLimit} gols</div>
          <strong className="mt-1 block text-3xl">
            {match.homeScore} x {match.awayScore}
          </strong>
          <div className="mt-1 text-sm text-zinc-400">
            {homeTeam?.name || "Time 1"} x {awayTeam?.name || "Time 2"}
          </div>
        </div>

        <div className="space-y-2">
          <SelectField value={scoringTeamId} options={scoringTeamOptions} onChange={onScoringTeamChange} ariaLabel="Time que fez o gol" selectClassName="bg-zinc-900" />
          <SelectField value={scorerKey} options={scorerSelectOptions} onChange={onScorerChange} ariaLabel="Jogador que fez o gol" selectClassName="bg-zinc-900" />
        </div>

        <button disabled={match.status === "finished"} onClick={onGoal} className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 font-bold px-4 py-4 rounded-lg text-base">
          <Plus size={18} /> Registrar gol
        </button>
        <button disabled={match.status === "finished"} onClick={onFinish} className="w-full flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 text-rose-300 hover:text-rose-200 disabled:opacity-40 px-4 py-3 rounded-lg text-sm">
          <Square size={14} /> Finalizar partida
        </button>
      </div>

      {isTimeUp && match.status === "running" && (
        <TimeUpActions
          homeTeam={homeTeam}
          awayTeam={awayTeam}
          allowPenalties={Boolean(match.allowPenalties)}
          isDraw={match.homeScore === match.awayScore}
          canDrawBothOut={!isTournamentMatch && totalTeams >= 4 && match.homeScore === match.awayScore}
          tournamentMode={isTournamentMatch}
          onFinishByTime={onFinishByTime}
          onDrawBothOut={onDrawBothOut}
          onAddExtraTime={onAddExtraTime}
          onPenaltyWinner={onPenaltyWinner}
        />
      )}

      <GoalList goals={goals} teams={[homeTeam, awayTeam]} onRemoveGoal={onRemoveGoal} />
    </div>
  );
}

function GoalList({ goals, teams, onRemoveGoal }: { goals: GoalRecord[]; teams: (Team | undefined)[]; onRemoveGoal: (goalId: string) => void }) {
  if (goals.length === 0) return <Alert>Nenhum gol registrado nesta partida.</Alert>;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
      <h3 className="text-xs font-semibold text-zinc-500">Gols da partida</h3>
      {goals.map((goal, index) => {
        const team = teams.find((item) => item?.id === goal.teamId);
        return (
          <div key={goal.id} className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate">
              {index + 1}. {team?.name || "Time"} - {goal.playerName || "Sem artilheiro"}
              {goal.minute !== null ? ` (${goal.minute}min)` : ""}
            </span>
            <button onClick={() => onRemoveGoal(goal.id)} className="shrink-0 text-xs text-rose-300 hover:text-rose-200">
              remover
            </button>
          </div>
        );
      })}
    </div>
  );
}

import { Check, ChevronLeft, CircleUserRound, Footprints, Square, UsersRound } from "lucide-react";
import { useState } from "react";
import type { GoalRecord, MatchRecord, Team } from "../../types/player";
import { Alert } from "../ui/Alert";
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
  onGoal: (assistPlayerKey: string | null) => Promise<boolean>;
  onFinish: () => void;
  onFinishByTime: () => void;
  onDrawBothOut: () => void;
  onAddExtraTime: (minutes: number) => void;
  onPenaltyWinner: (teamId: string) => void;
  onRemoveGoal: (goalId: string) => void;
}

interface GoalFlowState {
  matchId: string;
  goalCount: number;
  step: "team" | "scorer" | "assist" | "confirm";
  assistPlayerKey: string;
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
  const [goalFlowState, setGoalFlowState] = useState<GoalFlowState>({
    matchId: "",
    goalCount: -1,
    step: "team",
    assistPlayerKey: "",
  });
  const [isRecordingGoal, setIsRecordingGoal] = useState(false);
  const goals = match?.goals || [];
  const goalFlow = match && goalFlowState.matchId === match.id && goalFlowState.goalCount === goals.length
    ? goalFlowState
    : { matchId: match?.id || "", goalCount: goals.length, step: "team" as const, assistPlayerKey: "" };

  function updateGoalFlow(updates: Partial<Pick<GoalFlowState, "step" | "assistPlayerKey">>) {
    setGoalFlowState({ ...goalFlow, ...updates });
  }

  if (!match) {
    return <Alert>Nenhuma partida iniciada ainda.</Alert>;
  }

  const scoringTeam = [homeTeam, awayTeam].find((team) => team?.id === scoringTeamId);
  const assistOptions = scorerOptions.filter((player) => player.key !== scorerKey);

  async function submitGoal() {
    setIsRecordingGoal(true);
    try {
      const saved = await onGoal(goalFlow.assistPlayerKey || null);
      if (saved) {
        updateGoalFlow({ step: "team", assistPlayerKey: "" });
      }
    } finally {
      setIsRecordingGoal(false);
    }
  }

  return (
    <div className="space-y-4">
      <section className="app-card relative overflow-hidden rounded-2xl p-4 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="relative">
          <div className="mb-5 flex items-center justify-between gap-3">
            <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] ${
              match.status === "running" ? "bg-emerald-500/10 text-emerald-300" : match.status === "finished" ? "bg-zinc-800 text-zinc-400" : "bg-amber-500/10 text-amber-300"
            }`}>
              <span className={`size-1.5 rounded-full ${match.status === "running" ? "animate-pulse bg-emerald-400" : match.status === "finished" ? "bg-zinc-500" : "bg-amber-400"}`} />
              {match.status === "running" ? "Ao vivo" : match.status === "finished" ? "Encerrada" : "Preparada"}
            </span>
            {isTournamentMatch && <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-zinc-500">Torneio</span>}
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-5">
            <div className="min-w-0 text-center">
              <div className="mx-auto mb-2 grid size-10 place-items-center rounded-xl border border-zinc-700/70 bg-zinc-800/70 text-xs font-black text-zinc-300 sm:size-12">
                {(homeTeam?.name || "T1").slice(0, 2).toUpperCase()}
              </div>
              <p className="truncate text-xs font-bold text-zinc-200 sm:text-base">{homeTeam?.name || "Time 1"}</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <strong className="min-w-[1ch] text-4xl font-black tabular-nums tracking-tight sm:text-6xl">{match.homeScore}</strong>
              <span className="text-xl font-light text-zinc-600 sm:text-3xl">:</span>
              <strong className="min-w-[1ch] text-4xl font-black tabular-nums tracking-tight sm:text-6xl">{match.awayScore}</strong>
            </div>
            <div className="min-w-0 text-center">
              <div className="mx-auto mb-2 grid size-10 place-items-center rounded-xl border border-zinc-700/70 bg-zinc-800/70 text-xs font-black text-zinc-300 sm:size-12">
                {(awayTeam?.name || "T2").slice(0, 2).toUpperCase()}
              </div>
              <p className="truncate text-xs font-bold text-zinc-200 sm:text-base">{awayTeam?.name || "Time 2"}</p>
            </div>
          </div>

          <div className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-zinc-700/60 bg-zinc-900/70 px-3 py-1.5 text-[11px] text-zinc-400">
            <span className="font-mono font-bold tabular-nums text-emerald-300">
              {match.status === "running" ? timeLabel : match.status === "finished" ? "FIM" : `${match.ruleLimit} min`}
            </span>
            <span className="text-zinc-600">·</span>
            <span>{match.status === "running" ? "tempo restante" : match.status === "finished" ? "partida encerrada" : "duração da partida"}</span>
            <span className="hidden text-zinc-600 sm:inline">·</span>
            <span className="hidden sm:inline">limite de {match.goalLimit} gols</span>
          </div>
        </div>

        <section className="mt-6 rounded-xl border border-zinc-800/80 bg-zinc-950/50 p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400">Registro do gol</p>
              <h3 className="mt-1 text-sm font-bold">
                {goalFlow.step === "team" && "Qual time marcou?"}
                {goalFlow.step === "scorer" && "Quem fez o gol?"}
                {goalFlow.step === "assist" && "Alguém deu o passe?"}
                {goalFlow.step === "confirm" && "Confirme o lance"}
              </h3>
            </div>
            {goalFlow.step !== "team" && (
              <button
                type="button"
                onClick={() => updateGoalFlow({ step: goalFlow.step === "confirm" ? (scorerKey ? "assist" : "scorer") : goalFlow.step === "assist" ? "scorer" : "team" })}
                className="flex min-h-10 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-zinc-400 hover:bg-zinc-800"
              >
                <ChevronLeft size={15} /> Voltar
              </button>
            )}
          </div>

          {goalFlow.step === "team" && (
            <div className="grid grid-cols-2 gap-2">
              {[homeTeam, awayTeam].filter((team): team is Team => Boolean(team)).map((team) => (
                <button
                  key={team.id}
                  type="button"
                  disabled={match.status !== "running"}
                  onClick={() => {
                    onScoringTeamChange(team.id || "");
                    onScorerChange("");
                    updateGoalFlow({ assistPlayerKey: "", step: "scorer" });
                  }}
                  className="flex min-h-16 items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-left hover:border-emerald-500/60 hover:bg-emerald-950/40 disabled:opacity-40"
                >
                  <UsersRound size={17} className="shrink-0 text-emerald-400" />
                  <span className="min-w-0 truncate text-sm font-bold">{team.name || "Time"}</span>
                </button>
              ))}
            </div>
          )}

          {goalFlow.step === "scorer" && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onScorerChange("");
                  updateGoalFlow({ assistPlayerKey: "", step: "confirm" });
                }}
                className="flex min-h-12 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 text-left text-xs font-semibold text-zinc-400 hover:border-zinc-600"
              >
                <CircleUserRound size={16} /> Sem identificação
              </button>
              {scorerOptions.map((player) => (
                <button
                  key={player.key}
                  type="button"
                  onClick={() => {
                    onScorerChange(player.key);
                    updateGoalFlow({ step: "assist" });
                  }}
                  className={`flex min-h-12 items-center gap-2 rounded-lg border px-3 text-left text-sm font-semibold ${
                    scorerKey === player.key ? "border-emerald-500/70 bg-emerald-500/10 text-emerald-200" : "border-zinc-800 bg-zinc-900/70 text-zinc-200 hover:border-zinc-600"
                  }`}
                >
                  <span className="truncate">{player.name}</span>
                </button>
              ))}
            </div>
          )}

          {goalFlow.step === "assist" && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  updateGoalFlow({ assistPlayerKey: "", step: "confirm" });
                }}
                className="flex min-h-12 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 text-left text-xs font-semibold text-zinc-400 hover:border-zinc-600"
              >
                Sem assistência
              </button>
              {assistOptions.map((player) => (
                <button
                  key={player.key}
                  type="button"
                  onClick={() => {
                    updateGoalFlow({ assistPlayerKey: player.key, step: "confirm" });
                  }}
                  className={`flex min-h-12 items-center gap-2 rounded-lg border px-3 text-left text-sm font-semibold ${
                    goalFlow.assistPlayerKey === player.key ? "border-emerald-500/70 bg-emerald-500/10 text-emerald-200" : "border-zinc-800 bg-zinc-900/70 text-zinc-200 hover:border-zinc-600"
                  }`}
                >
                  <Footprints size={15} className="shrink-0 text-zinc-500" />
                  <span className="truncate">{player.name}</span>
                </button>
              ))}
            </div>
          )}

          {goalFlow.step === "confirm" && (
            <>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 text-sm">
                <p className="font-bold text-zinc-100">{scoringTeam?.name || "Time"}</p>
                <p className="mt-1 text-zinc-400">Gol: {scorerOptions.find((player) => player.key === scorerKey)?.name || "Sem identificação"}</p>
                {scorerKey && <p className="mt-1 text-zinc-400">Assistência: {assistOptions.find((player) => player.key === goalFlow.assistPlayerKey)?.name || "Sem assistência"}</p>}
              </div>
              <button
                type="button"
                disabled={match.status !== "running" || isRecordingGoal}
                onClick={() => void submitGoal()}
                className="mt-3 flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-4 text-base font-black text-zinc-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isRecordingGoal ? <><span className="animate-pulse">Salvando gol...</span></> : <><Check size={18} /> Confirmar gol</>}
              </button>
            </>
          )}

          {match.status !== "running" && <p className="mt-3 text-xs text-zinc-500">O registro de gols fica disponível durante uma partida ao vivo.</p>}
        </section>

        <button disabled={match.status !== "running"} onClick={onFinish} className="mt-2 w-full flex min-h-12 items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm font-semibold text-zinc-400 hover:border-rose-900/70 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40">
          <Square size={14} /> Finalizar partida
        </button>
      </section>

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
              {goal.assistPlayerName ? ` · Assist. ${goal.assistPlayerName}` : ""}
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

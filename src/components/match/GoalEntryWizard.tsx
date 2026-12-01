import { Check, ChevronLeft, CircleUserRound, Footprints, Shirt } from "lucide-react";
import { useState } from "react";
import type { MatchRecord, Team } from "../../types/player";
import { teamColorFor } from "../../utils/teamColors";

interface GoalEntryWizardProps {
  match: MatchRecord;
  homeTeam?: Team;
  awayTeam?: Team;
  scoringTeamId: string;
  scorerKey: string;
  scorerOptions: { key: string; name: string }[];
  onScoringTeamChange: (teamId: string) => void;
  onScorerChange: (playerKey: string) => void;
  onGoal: (assistPlayerKey: string | null) => Promise<boolean>;
}

interface GoalFlowState {
  matchId: string;
  goalCount: number;
  step: "team" | "scorer" | "assist" | "confirm";
  assistPlayerKey: string;
}

export function GoalEntryWizard({
  match,
  homeTeam,
  awayTeam,
  scoringTeamId,
  scorerKey,
  scorerOptions,
  onScoringTeamChange,
  onScorerChange,
  onGoal,
}: GoalEntryWizardProps) {
  const [goalFlowState, setGoalFlowState] = useState<GoalFlowState>({
    matchId: "",
    goalCount: -1,
    step: "team",
    assistPlayerKey: "",
  });
  const [isRecordingGoal, setIsRecordingGoal] = useState(false);
  const goalCount = match.goals?.length || 0;
  const goalFlow = goalFlowState.matchId === match.id && goalFlowState.goalCount === goalCount
    ? goalFlowState
    : { matchId: match.id, goalCount, step: "team" as const, assistPlayerKey: "" };

  function updateGoalFlow(updates: Partial<Pick<GoalFlowState, "step" | "assistPlayerKey">>) {
    setGoalFlowState({ ...goalFlow, ...updates });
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
    <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg)]/50 p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand)]">Registro do gol</p>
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
            className="flex min-h-10 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[var(--ink-soft)] hover:bg-[var(--surface)]"
          >
            <ChevronLeft size={15} /> Voltar
          </button>
        )}
      </div>

      <div className="chalk-divider mb-3" />

      {goalFlow.step === "team" && (
        <div className="grid grid-cols-2 gap-2">
          {[homeTeam, awayTeam].filter((team): team is Team => Boolean(team)).map((team, index) => {
            const color = teamColorFor(team.color, index);
            return (
              <button
                key={team.id}
                type="button"
                disabled={match.status !== "running"}
                onClick={() => {
                  onScoringTeamChange(team.id || "");
                  onScorerChange("");
                  updateGoalFlow({ assistPlayerKey: "", step: "scorer" });
                }}
                className={`flex min-h-16 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left ring-1 ring-inset hover:bg-[var(--brand)]/10 disabled:opacity-40 ${color.ring}`}
              >
                <span className={`grid size-7 shrink-0 place-items-center rounded-full ${color.chipBg} ${color.chipRing}`}>
                  <Shirt size={14} className={color.chipText} />
                </span>
                <span className="min-w-0 truncate text-sm font-bold">{team.name || "Time"}</span>
              </button>
            );
          })}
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
            className="flex min-h-12 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)]/70 px-3 text-left text-xs font-semibold text-[var(--ink-soft)] hover:border-[var(--ink-soft)]"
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
                scorerKey === player.key ? "border-[var(--brand)]/70 bg-[var(--brand)]/10 text-[var(--brand)]" : "border-[var(--border)] bg-[var(--surface)]/70 text-[var(--ink)] hover:border-[var(--ink-soft)]"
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
            className="flex min-h-12 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)]/70 px-3 text-left text-xs font-semibold text-[var(--ink-soft)] hover:border-[var(--ink-soft)]"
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
                goalFlow.assistPlayerKey === player.key ? "border-[var(--brand)]/70 bg-[var(--brand)]/10 text-[var(--brand)]" : "border-[var(--border)] bg-[var(--surface)]/70 text-[var(--ink)] hover:border-[var(--ink-soft)]"
              }`}
            >
              <Footprints size={15} className="shrink-0 text-[var(--ink-soft)]" />
              <span className="truncate">{player.name}</span>
            </button>
          ))}
        </div>
      )}

      {goalFlow.step === "confirm" && (
        <>
          <div className="anim-fade-up rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 p-3 text-sm">
            <p className="font-bold text-[var(--ink)]">{scoringTeam?.name || "Time"}</p>
            <p className="mt-1 text-[var(--ink-soft)]">Gol: {scorerOptions.find((player) => player.key === scorerKey)?.name || "Sem identificação"}</p>
            {scorerKey && <p className="mt-1 text-[var(--ink-soft)]">Assistência: {assistOptions.find((player) => player.key === goalFlow.assistPlayerKey)?.name || "Sem assistência"}</p>}
          </div>
          <button
            type="button"
            disabled={match.status !== "running" || isRecordingGoal}
            onClick={() => void submitGoal()}
            className="mt-3 flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-4 text-base font-black text-[var(--brand-ink)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isRecordingGoal ? <span className="animate-pulse">Salvando gol...</span> : <><Check size={18} /> Confirmar gol</>}
          </button>
        </>
      )}

      {match.status !== "running" && <p className="mt-3 text-xs text-[var(--ink-soft)]">O registro de gols fica disponível durante uma partida ao vivo.</p>}
    </section>
  );
}

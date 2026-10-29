import { Square } from "lucide-react";
import type { MatchRecord, Team } from "../../types/player";
import { Alert } from "../ui/Alert";
import { GoalEntryWizard } from "./GoalEntryWizard";
import { GoalList } from "./GoalList";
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

  return (
    <div className="anim-fade-up space-y-4">
      <section className="app-card relative overflow-hidden rounded-2xl p-4 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-[var(--brand)]/5 blur-3xl" />
        <div className="relative">
          <div className="mb-5 flex items-center justify-between gap-3">
            <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] ${
              match.status === "running" ? "bg-[var(--danger)]/10 text-[var(--danger)]" : match.status === "finished" ? "bg-[var(--surface)] text-[var(--ink-soft)]" : "bg-[var(--accent)]/10 text-[var(--accent)]"
            }`}>
              <span className={`size-1.5 rounded-full ${match.status === "running" ? "animate-pulse bg-[var(--danger)]" : match.status === "finished" ? "bg-[var(--ink-soft)]" : "bg-[var(--accent)]"}`} />
              {match.status === "running" ? "Ao vivo" : match.status === "finished" ? "Encerrada" : "Preparada"}
            </span>
            {isTournamentMatch && <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-soft)]">Torneio</span>}
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-5">
            <div className="min-w-0 text-center">
              <div className="mx-auto mb-2 grid size-10 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-black text-[var(--ink)] sm:size-12">
                {(homeTeam?.name || "T1").slice(0, 2).toUpperCase()}
              </div>
              <p className="truncate text-xs font-bold text-[var(--ink)] sm:text-base">{homeTeam?.name || "Time 1"}</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <strong key={`home-${match.homeScore}`} className="anim-pop min-w-[1ch] font-[var(--font-display)] text-5xl font-bold tabular-nums tracking-tight sm:text-7xl">
                {match.homeScore}
              </strong>
              <span className="text-xl font-light text-[var(--ink-soft)] sm:text-3xl">:</span>
              <strong key={`away-${match.awayScore}`} className="anim-pop min-w-[1ch] font-[var(--font-display)] text-5xl font-bold tabular-nums tracking-tight sm:text-7xl">
                {match.awayScore}
              </strong>
            </div>
            <div className="min-w-0 text-center">
              <div className="mx-auto mb-2 grid size-10 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-black text-[var(--ink)] sm:size-12">
                {(awayTeam?.name || "T2").slice(0, 2).toUpperCase()}
              </div>
              <p className="truncate text-xs font-bold text-[var(--ink)] sm:text-base">{awayTeam?.name || "Time 2"}</p>
            </div>
          </div>

          <div className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[11px] text-[var(--ink-soft)]">
            <span className="font-[var(--font-mono)] font-bold tabular-nums text-[var(--brand)]">
              {match.status === "running" ? timeLabel : match.status === "finished" ? "FIM" : `${match.ruleLimit} min`}
            </span>
            <span className="text-[var(--ink-soft)]">·</span>
            <span>{match.status === "running" ? "tempo restante" : match.status === "finished" ? "partida encerrada" : "duração da partida"}</span>
            <span className="hidden text-[var(--ink-soft)] sm:inline">·</span>
            <span className="hidden sm:inline">limite de {match.goalLimit} gols</span>
          </div>
        </div>

        <GoalEntryWizard
          match={match}
          homeTeam={homeTeam}
          awayTeam={awayTeam}
          scoringTeamId={scoringTeamId}
          scorerKey={scorerKey}
          scorerOptions={scorerOptions}
          onScoringTeamChange={onScoringTeamChange}
          onScorerChange={onScorerChange}
          onGoal={onGoal}
        />

        <button
          type="button"
          disabled={match.status !== "running"}
          onClick={onFinish}
          className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--ink-soft)] hover:border-[var(--danger)]/60 hover:text-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-40"
        >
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

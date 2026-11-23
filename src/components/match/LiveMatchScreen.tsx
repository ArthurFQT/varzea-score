import { Maximize2, Minimize2, Square } from "lucide-react";
import { useState } from "react";
import type { MatchRecord, Team } from "../../types/player";
import { defaultTeamName, teamBandBackground, teamBandBorder, teamColorFor } from "../../utils/teamColors";
import { Alert } from "../ui/Alert";
import { Badge } from "../ui/Badge";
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
  const [immersiveEnabled, setImmersiveEnabled] = useState(false);
  const [autoActivatedMatchId, setAutoActivatedMatchId] = useState<string | null>(null);

  if (!match) {
    return <Alert>Nenhuma partida iniciada ainda.</Alert>;
  }

  if (match.status === "running" && autoActivatedMatchId !== match.id) {
    setAutoActivatedMatchId(match.id);
    setImmersiveEnabled(true);
  }

  const immersive = immersiveEnabled && !isTimeUp;
  const goals = match.goals || [];
  const homeColor = teamColorFor(homeTeam?.color, 0);
  const awayColor = teamColorFor(awayTeam?.color, 1);

  return (
    <div className="anim-fade-up space-y-4">
      <section className="app-card shape-pennant relative overflow-hidden p-4 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-[var(--brand)]/5 blur-3xl" />
        <div className="relative">
          {!immersive && (
            <div className="mb-5 flex items-center justify-between gap-3">
              <Badge tone={match.status === "running" ? "live" : match.status === "finished" ? "finished" : "warning"}>
                {match.status === "running" ? "Ao vivo" : match.status === "finished" ? "Encerrada" : "Preparada"}
              </Badge>
              {isTournamentMatch && <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-soft)]">Torneio</span>}
            </div>
          )}

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-5">
            <div className="min-w-0 text-center">
              <div
                className="shape-pennant mx-auto mb-2 grid size-10 place-items-center border text-xs font-black text-[var(--ink)] sm:size-12"
                style={{ background: teamBandBackground(homeColor.hex), borderColor: teamBandBorder(homeColor.hex), ["--pennant-notch" as string]: "6px" }}
              >
                {(homeTeam?.name || "T1").slice(0, 2).toUpperCase()}
              </div>
              <p className="truncate text-xs font-bold text-[var(--ink)] sm:text-base">{homeTeam?.name || defaultTeamName(homeTeam?.color, 0)}</p>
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
              <div
                className="shape-pennant mx-auto mb-2 grid size-10 place-items-center border text-xs font-black text-[var(--ink)] sm:size-12"
                style={{ background: teamBandBackground(awayColor.hex), borderColor: teamBandBorder(awayColor.hex), ["--pennant-notch" as string]: "6px" }}
              >
                {(awayTeam?.name || "T2").slice(0, 2).toUpperCase()}
              </div>
              <p className="truncate text-xs font-bold text-[var(--ink)] sm:text-base">{awayTeam?.name || defaultTeamName(awayTeam?.color, 1)}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => match.status === "running" && setImmersiveEnabled((value) => !value)}
            className={`mx-auto mt-5 flex items-center gap-2 rounded-full border text-[11px] text-[var(--ink-soft)] transition-all duration-300 ${
              immersive ? "w-full justify-center py-5" : "w-fit"
            } ${
              match.status === "running"
                ? "border-[var(--brand)]/40 bg-[var(--brand)]/10 px-4 py-2 sm:px-3 sm:py-1.5"
                : "border-[var(--border)] bg-[var(--surface)] px-3 py-1.5"
            }`}
          >
            <span
              key={`${match.status}-${immersive}`}
              className={`anim-pop font-[var(--font-mono)] font-black tabular-nums text-[var(--brand)] transition-all duration-300 ${
                immersive ? "text-6xl sm:text-7xl" : match.status === "running" ? "text-2xl sm:text-2xl" : "text-xs"
              }`}
            >
              {match.status === "running" ? timeLabel : match.status === "finished" ? "FIM" : `${match.ruleLimit} min`}
            </span>
            {!immersive && (
              <>
                <span className="text-[var(--ink-soft)]">·</span>
                <span>{match.status === "running" ? "tempo restante" : match.status === "finished" ? "partida encerrada" : "duração da partida"}</span>
                <span className="hidden text-[var(--ink-soft)] sm:inline">·</span>
                <span className="hidden sm:inline">limite de {match.goalLimit} gols</span>
              </>
            )}
            {match.status === "running" &&
              (immersive ? <Minimize2 size={14} className="ml-2 shrink-0 text-[var(--brand)]" /> : <Maximize2 size={11} className="shrink-0 text-[var(--brand)]" />)}
          </button>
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

        {!immersive && (
          <button
            type="button"
            disabled={match.status !== "running"}
            onClick={onFinish}
            className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--ink-soft)] hover:border-[var(--danger)]/60 hover:text-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Square size={14} /> Finalizar partida
          </button>
        )}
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

      {!immersive && <GoalList goals={goals} teams={[homeTeam, awayTeam]} onRemoveGoal={onRemoveGoal} />}
    </div>
  );
}

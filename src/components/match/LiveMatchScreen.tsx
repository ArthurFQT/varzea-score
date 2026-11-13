import { Maximize2, Minimize2, Square } from "lucide-react";
import { useState } from "react";
import type { MatchRecord, Team } from "../../types/player";
import { defaultTeamName, teamColorFor } from "../../utils/teamColors";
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
      <section className="app-card relative overflow-hidden rounded-2xl p-4 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="relative">
          {!immersive && (
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] ${
                match.status === "running" ? "bg-emerald-500/10 text-emerald-300" : match.status === "finished" ? "bg-zinc-800 text-zinc-400" : "bg-amber-500/10 text-amber-300"
              }`}>
                <span className={`size-1.5 rounded-full ${match.status === "running" ? "animate-pulse bg-emerald-400" : match.status === "finished" ? "bg-zinc-500" : "bg-amber-400"}`} />
                {match.status === "running" ? "Ao vivo" : match.status === "finished" ? "Encerrada" : "Preparada"}
              </span>
              {isTournamentMatch && <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-zinc-500">Torneio</span>}
            </div>
          )}

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-5">
            <div className="min-w-0 text-center">
              <div
                className={`mx-auto mb-2 grid size-10 place-items-center rounded-xl text-xs font-black sm:size-12 ${homeColor.chipBg} ${homeColor.chipText} ${homeColor.chipRing} ${homeColor.glow}`}
              >
                {(homeTeam?.name || "T1").slice(0, 2).toUpperCase()}
              </div>
              <p className="truncate text-xs font-bold text-zinc-200 sm:text-base">{homeTeam?.name || defaultTeamName(homeTeam?.color, 0)}</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <strong key={`home-${match.homeScore}`} className="anim-pop min-w-[1ch] text-4xl font-black tabular-nums tracking-tight sm:text-6xl">
                {match.homeScore}
              </strong>
              <span className="text-xl font-light text-zinc-600 sm:text-3xl">:</span>
              <strong key={`away-${match.awayScore}`} className="anim-pop min-w-[1ch] text-4xl font-black tabular-nums tracking-tight sm:text-6xl">
                {match.awayScore}
              </strong>
            </div>
            <div className="min-w-0 text-center">
              <div
                className={`mx-auto mb-2 grid size-10 place-items-center rounded-xl text-xs font-black sm:size-12 ${awayColor.chipBg} ${awayColor.chipText} ${awayColor.chipRing} ${awayColor.glow}`}
              >
                {(awayTeam?.name || "T2").slice(0, 2).toUpperCase()}
              </div>
              <p className="truncate text-xs font-bold text-zinc-200 sm:text-base">{awayTeam?.name || defaultTeamName(awayTeam?.color, 1)}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => match.status === "running" && setImmersiveEnabled((value) => !value)}
            className={`mx-auto mt-5 flex items-center gap-2 rounded-full border text-[11px] text-zinc-400 transition-all duration-300 ${
              immersive ? "w-full justify-center py-5" : "w-fit"
            } ${
              match.status === "running"
                ? "border-emerald-500/40 bg-emerald-500/10 px-4 py-2 sm:px-3 sm:py-1.5"
                : "border-zinc-700/60 bg-zinc-900/70 px-3 py-1.5"
            }`}
          >
            <span
              key={`${match.status}-${immersive}`}
              className={`anim-pop font-mono font-black tabular-nums text-emerald-300 transition-all duration-300 ${
                immersive ? "text-6xl sm:text-7xl" : match.status === "running" ? "text-2xl sm:text-2xl" : "text-xs"
              }`}
            >
              {match.status === "running" ? timeLabel : match.status === "finished" ? "FIM" : `${match.ruleLimit} min`}
            </span>
            {!immersive && (
              <>
                <span className="text-zinc-600">·</span>
                <span>{match.status === "running" ? "tempo restante" : match.status === "finished" ? "partida encerrada" : "duração da partida"}</span>
                <span className="hidden text-zinc-600 sm:inline">·</span>
                <span className="hidden sm:inline">limite de {match.goalLimit} gols</span>
              </>
            )}
            {match.status === "running" &&
              (immersive ? <Minimize2 size={14} className="ml-2 shrink-0 text-emerald-400" /> : <Maximize2 size={11} className="shrink-0 text-emerald-400" />)}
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
            className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm font-semibold text-zinc-400 hover:border-rose-900/70 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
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

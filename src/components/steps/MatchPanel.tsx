import { History, Play, Radio, Trophy } from "lucide-react";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import { useMatchController, type MatchTab } from "../../hooks/useMatchController";
import type { Team } from "../../types/player";
import { LiveMatchScreen } from "../match/LiveMatchScreen";
import { MatchHistoryScreen } from "../match/MatchHistoryScreen";
import { MatchSetupScreen } from "../match/MatchSetupScreen";
import { NextMatchSuggestion } from "../match/NextMatchSuggestion";
import { StatsScreen } from "../match/StatsScreen";
import { TournamentScreen } from "../match/TournamentScreen";
import { PublicResultsLink } from "../results/PublicResultsLink";
import { Alert } from "../ui/Alert";
import type { TabItem } from "../ui/Tabs";

interface MatchPanelProps {
  drawEventId: string | null;
  teams: Team[];
  initialTab?: MatchTab;
}

const MATCH_TABS: TabItem<MatchTab>[] = [
  { key: "setup", label: "Preparar", icon: Play },
  { key: "live", label: "Ao vivo", icon: Radio },
  { key: "history", label: "Histórico", icon: History },
  { key: "stats", label: "Estatísticas", icon: Trophy },
];

export function MatchPanel({ drawEventId, teams, initialTab = "setup" }: MatchPanelProps) {
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const m = useMatchController({ drawEventId, teams, initialTab, confirm });

  return (
    <div className="anim-fade-up space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand)]">
            {initialTab === "tournament" ? "Dia de decisão" : "Central da rodada"}
          </p>
          <h2 className="mt-1 font-[var(--font-display)] text-3xl font-semibold tracking-tight">
            {initialTab === "tournament" ? "Torneio dos Peladeiros" : "Jogo"}
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">{m.playableTeams.length} times disponíveis</p>
        </div>
        {drawEventId && <PublicResultsLink drawEventId={drawEventId} />}
      </div>
      {m.isLoading && <Alert>Carregando partida e histórico...</Alert>}
      {m.message && <Alert>{m.message}</Alert>}

      {initialTab !== "tournament" && (
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 sm:grid-cols-4">
          {MATCH_TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => m.changeTab(key)}
              aria-current={m.tab === key ? "page" : undefined}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-bold transition-colors sm:text-sm ${
                m.tab === key
                  ? "bg-[var(--brand)] text-[var(--brand-ink)] shadow-sm shadow-black/20"
                  : "text-[var(--ink-soft)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
              }`}
            >
              {Icon && <Icon size={16} aria-hidden="true" />}
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}

      {initialTab === "tournament" && m.tab === "tournament" && (
        <TournamentScreen
          key={drawEventId || "no-draw"}
          drawEventId={drawEventId}
          teams={m.playableTeams}
          matches={m.matchHistory}
          currentMatch={m.match}
          onStartFixture={m.handleStartTournamentFixture}
          onOpenMatch={(selected) => m.hydrateMatch(selected, "tournament")}
          liveMatchActions={{
            homeTeam: m.playableTeams.find((team) => team.id === m.match?.homeTeamId),
            awayTeam: m.playableTeams.find((team) => team.id === m.match?.awayTeamId),
            scoringTeamId: m.scoringTeamId,
            scorerKey: m.scorerKey,
            scorerOptions: m.scorerOptions,
            timeLabel: m.timeLabel,
            isTimeUp: m.isTimeUp,
            totalTeams: m.playableTeams.length,
            onScoringTeamChange: m.setScoringTeamId,
            onScorerChange: m.setScorerKey,
            onGoal: m.handleGoal,
            onFinish: m.handleFinish,
            onFinishByTime: m.handleFinishByTime,
            onDrawBothOut: m.handleDrawBothOut,
            onAddExtraTime: m.handleAddExtraTime,
            onPenaltyWinner: m.handlePenaltyWinner,
            onRemoveGoal: m.handleRemoveGoal,
          }}
        />
      )}

      {m.tab === "setup" && initialTab !== "tournament" && (
        <MatchSetupScreen
          drawEventId={drawEventId}
          teams={m.playableTeams}
          homeTeamId={m.homeTeamId}
          awayTeamId={m.awayTeamId}
          durationMinutes={m.durationMinutes}
          goalLimit={m.goalLimit}
          allowPenalties={m.allowPenalties}
          currentMatchStatus={m.match?.status}
          onHomeTeamChange={m.setHomeTeamId}
          onAwayTeamChange={m.setAwayTeamId}
          onDurationMinutesChange={m.setDurationMinutes}
          onGoalLimitChange={m.setGoalLimit}
          onAllowPenaltiesChange={m.setAllowPenalties}
          onRandomStart={m.handleRandomStart}
          onStart={m.handleCreateAndStart}
          isLoading={m.isLoading || m.isStarting}
        />
      )}

      {m.tab === "live" && (
        <LiveMatchScreen
          match={m.match}
          homeTeam={m.homeTeam}
          awayTeam={m.awayTeam}
          scoringTeamId={m.scoringTeamId}
          scorerKey={m.scorerKey}
          scorerOptions={m.scorerOptions}
          timeLabel={m.timeLabel}
          isTimeUp={m.isTimeUp}
          totalTeams={m.playableTeams.length}
          onScoringTeamChange={m.setScoringTeamId}
          onScorerChange={m.setScorerKey}
          onGoal={m.handleGoal}
          onFinish={m.handleFinish}
          onFinishByTime={m.handleFinishByTime}
          onDrawBothOut={m.handleDrawBothOut}
          onAddExtraTime={m.handleAddExtraTime}
          onPenaltyWinner={m.handlePenaltyWinner}
          onRemoveGoal={m.handleRemoveGoal}
        />
      )}

      {m.tab === "live" && m.match?.status === "finished" && (
        <NextMatchSuggestion suggestion={m.nextSuggestion} onStart={m.handleStartSuggestedMatch} />
      )}

      {m.tab === "history" && (
        <MatchHistoryScreen
          matches={m.matchHistory}
          teams={m.playableTeams}
          selectedMatchId={m.match?.id}
          onSelectMatch={(selected) => m.hydrateMatch(selected, "live")}
        />
      )}

      {m.tab === "stats" && (
        <StatsScreen
          stats={m.stats}
          startDate={m.statsStartDate}
          endDate={m.statsEndDate}
          error={m.statsError}
          onStartDateChange={m.setStatsStartDate}
          onEndDateChange={m.setStatsEndDate}
          onRefresh={m.refreshStats}
        />
      )}
      {confirmDialog}
    </div>
  );
}

import { History, Play, Radio, Trophy } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LiveMatchScreen } from "../match/LiveMatchScreen";
import { MatchHistoryScreen } from "../match/MatchHistoryScreen";
import { MatchSetupScreen } from "../match/MatchSetupScreen";
import { NextMatchSuggestion, type SuggestedMatch } from "../match/NextMatchSuggestion";
import { StatsScreen } from "../match/StatsScreen";
import { TournamentScreen } from "../match/TournamentScreen";
import { Alert } from "../ui/Alert";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import type { MatchRecord, StatsSummary, Team } from "../../types/player";
import { addExtraTime, addGoal, createMatch, finishMatch, loadCurrentMatch, loadMatches, loadStats, removeGoal, startMatch } from "../../utils/matchApi";
import { playMatchEndSound } from "../../utils/sounds";

interface MatchPanelProps {
  drawEventId: string | null;
  teams: Team[];
  initialTab?: MatchTab;
}

type MatchTab = "setup" | "live" | "history" | "stats" | "tournament";

const MATCH_TABS: { id: MatchTab; label: string; icon: typeof Play }[] = [
  { id: "setup", label: "Preparar", icon: Play },
  { id: "live", label: "Ao vivo", icon: Radio },
  { id: "history", label: "Histórico", icon: History },
  { id: "stats", label: "Estatísticas", icon: Trophy },
];

function getWinnerTeamId(match: MatchRecord) {
  if (match.penaltyWinnerTeamId) return match.penaltyWinnerTeamId;
  if (match.homeScore > match.awayScore) return match.homeTeamId;
  if (match.awayScore > match.homeScore) return match.awayTeamId;
  return null;
}

function getMatchFinishedTime(match: MatchRecord) {
  return match.finishedAt ? new Date(match.finishedAt).getTime() : 0;
}

function getDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getNextWaitingTeams(teams: Team[], matches: MatchRecord[], excludedTeamIds: string[], count: number) {
  const excluded = new Set(excludedTeamIds);
  const lastPlayedByTeam = new Map<string, number>();

  matches.forEach((match) => {
    const playedAt = getMatchFinishedTime(match) || (match.startedAt ? new Date(match.startedAt).getTime() : 0);
    [match.homeTeamId, match.awayTeamId].forEach((teamId) => {
      lastPlayedByTeam.set(teamId, Math.max(lastPlayedByTeam.get(teamId) || 0, playedAt));
    });
  });

  return teams
    .filter((team) => team.id && !excluded.has(team.id))
    .map((team, index) => ({ team, index, lastPlayedAt: lastPlayedByTeam.get(team.id || "") || 0 }))
    .sort((a, b) => a.lastPlayedAt - b.lastPlayedAt || a.index - b.index)
    .slice(0, count)
    .map((entry) => entry.team);
}

export function MatchPanel({ drawEventId, teams, initialTab = "setup" }: MatchPanelProps) {
  const playableTeams = useMemo(() => teams.filter((team) => team.id), [teams]);
  const [tab, setTab] = useState<MatchTab>(initialTab);
  const [homeTeamId, setHomeTeamId] = useState("");
  const [awayTeamId, setAwayTeamId] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(10);
  const [goalLimit, setGoalLimit] = useState(2);
  const [allowPenalties, setAllowPenalties] = useState(false);
  const [match, setMatch] = useState<MatchRecord | null>(null);
  const [matchHistory, setMatchHistory] = useState<MatchRecord[]>([]);
  const [scoringTeamId, setScoringTeamId] = useState("");
  const [scorerKey, setScorerKey] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [statsError, setStatsError] = useState("");
  const [statsStartDate, setStatsStartDate] = useState(() => getDateInputValue(new Date()));
  const [statsEndDate, setStatsEndDate] = useState(() => getDateInputValue(new Date()));
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(drawEventId));
  const [isStarting, setIsStarting] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const timeEndSoundPlayedRef = useRef<string | null>(null);
  const { confirm, dialog: confirmDialog } = useConfirmDialog();

  function changeTab(nextTab: MatchTab) {
    setTab(nextTab);
  }

  const homeTeam = playableTeams.find((team) => team.id === homeTeamId);
  const awayTeam = playableTeams.find((team) => team.id === awayTeamId);
  const scoringTeam = playableTeams.find((team) => team.id === scoringTeamId);
  const scorerOptions = useMemo(() => {
    if (!scoringTeam) return [];
    return [...scoringTeam.players, ...(scoringTeam.goalkeeper ? [scoringTeam.goalkeeper] : [])];
  }, [scoringTeam]);

  const nextSuggestion = useMemo((): SuggestedMatch | null => {
    if (!match || match.status !== "finished" || playableTeams.length < 3) return null;

    const history = matchHistory.some((item) => item.id === match.id) ? matchHistory : [match, ...matchHistory];
    if (match.finishReason === "draw_both_out") {
      const waitingTeams = getNextWaitingTeams(playableTeams, history, [match.homeTeamId, match.awayTeamId], 2);
      if (waitingTeams.length < 2) return null;
      return {
        homeTeam: waitingTeams[0],
        awayTeam: waitingTeams[1],
        reason: "Empate tirou os dois. Entram os dois times ha mais tempo sem jogar.",
      };
    }

    const winnerTeamId = getWinnerTeamId(match);
    const winner = playableTeams.find((team) => team.id === winnerTeamId);
    if (!winner) return null;

    const [nextOpponent] = getNextWaitingTeams(playableTeams, history, [winner.id || ""], 1);
    if (!nextOpponent) return null;

    return {
      homeTeam: winner,
      awayTeam: nextOpponent,
      reason: "Vencedor fica. Entra o proximo time da fila.",
    };
  }, [match, matchHistory, playableTeams]);

  const refreshMatchHistory = useCallback(async () => {
    if (!drawEventId) return;
    setMatchHistory(await loadMatches(drawEventId));
  }, [drawEventId]);

  const refreshStats = useCallback(async () => {
    if (!statsStartDate || !statsEndDate || statsStartDate > statsEndDate) return;
    try {
      const result = await loadStats(statsStartDate, statsEndDate);
      if (!Array.isArray(result.scorers) || !Array.isArray(result.assists) || typeof result.totalMatches !== "number") {
        throw new Error("A resposta da API de estatisticas esta desatualizada.");
      }
      setStats(result);
      setStatsError("");
    } catch (error) {
      console.error("Nao foi possivel carregar as estatisticas", error);
      setStatsError("Nao foi possivel carregar as estatisticas. Verifique se a migracao do banco foi aplicada e a API esta atualizada.");
    }
  }, [statsEndDate, statsStartDate]);

  function hydrateMatch(nextMatch: MatchRecord, nextTab: MatchTab = "live") {
    setMatch(nextMatch);
    setHomeTeamId(nextMatch.homeTeamId);
    setAwayTeamId(nextMatch.awayTeamId);
    setScoringTeamId(nextMatch.homeTeamId);
    setDurationMinutes(nextMatch.ruleLimit);
    setGoalLimit(nextMatch.goalLimit);
    setAllowPenalties(Boolean(nextMatch.allowPenalties));
    changeTab(nextTab);
    setMatchHistory((previous) => [nextMatch, ...previous.filter((item) => item.id !== nextMatch.id)]);

    if (nextMatch.startedAt && nextMatch.status === "running") {
      const elapsed = Math.floor((Date.now() - new Date(nextMatch.startedAt).getTime()) / 1000);
      const nextRemainingSeconds = Math.max(0, nextMatch.ruleLimit * 60 - elapsed);
      setRemainingSeconds(nextRemainingSeconds);
      setIsTimeUp(nextRemainingSeconds === 0);
      return;
    }

    setRemainingSeconds(nextMatch.status === "scheduled" ? nextMatch.ruleLimit * 60 : 0);
    setIsTimeUp(false);
  }

  function hydrateUpdatedMatch(nextMatch: MatchRecord) {
    hydrateMatch(nextMatch, tab === "tournament" ? "tournament" : "live");
  }

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (playableTeams.length < 2 || homeTeamId || awayTeamId) return;
    const first = playableTeams[0].id || "";
    const second = playableTeams[1].id || "";
    setHomeTeamId(first);
    setAwayTeamId(second);
    setScoringTeamId(first);
  }, [awayTeamId, homeTeamId, playableTeams]);

  useEffect(() => {
    if (!drawEventId) return;
    let active = true;

    setIsLoading(true);
    Promise.allSettled([loadCurrentMatch(drawEventId), loadMatches(drawEventId)])
      .then(([currentResult, historyResult]) => {
        if (!active) return;
        if (historyResult.status === "fulfilled") {
          setMatchHistory(historyResult.value);
        } else {
          console.error("Nao foi possivel carregar o historico", historyResult.reason);
        }
        if (currentResult.status === "fulfilled" && currentResult.value) {
          const currentMatch = currentResult.value;
          const currentTab =
            initialTab === "tournament" ? "tournament" : currentMatch.status === "running" ? "live" : "history";
          hydrateMatch(currentMatch, currentTab);
          setMessage(currentMatch.status === "running" ? "Partida em andamento carregada." : "Ultima partida carregada.");
        } else if (currentResult.status === "rejected") {
          console.error("Nao foi possivel carregar a partida atual", currentResult.reason);
          setMessage("Nao foi possivel carregar a partida atual.");
        }
        if (historyResult.status === "rejected" && currentResult.status === "fulfilled") {
          setMessage("Partida carregada, mas o historico nao respondeu.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [drawEventId, initialTab]);

  useEffect(() => {
    void refreshStats();
  }, [refreshStats]);

  useEffect(() => {
    if (!match || match.status !== "running" || !match.startedAt) return;
    const updateTime = () => {
      const endTime = new Date(match.startedAt || "").getTime() + match.ruleLimit * 60 * 1000;
      setRemainingSeconds(Math.max(0, Math.ceil((endTime - Date.now()) / 1000)));
    };
    updateTime();
    const id = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(id);
  }, [match]);

  useEffect(() => {
    if (!match || match.status !== "running" || remainingSeconds !== 0) return;
    if (timeEndSoundPlayedRef.current !== match.id) {
      timeEndSoundPlayedRef.current = match.id;
      playMatchEndSound();
      navigator.vibrate?.([250, 120, 250]);
    }
    setIsTimeUp(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds, match?.status]);

  function handleRandomStart() {
    if (playableTeams.length < 2) return;
    const shuffled = [...playableTeams].sort(() => Math.random() - 0.5);
    setHomeTeamId(shuffled[0].id || "");
    setAwayTeamId(shuffled[1].id || "");
    setScoringTeamId(shuffled[0].id || "");
  }

  async function createAndStartMatch(nextHomeTeamId: string, nextAwayTeamId: string) {
    if (!drawEventId || !nextHomeTeamId || !nextAwayTeamId || nextHomeTeamId === nextAwayTeamId) return;

    setIsStarting(true);
    setMessage("");
    try {
      const created = await createMatch({ drawEventId, homeTeamId: nextHomeTeamId, awayTeamId: nextAwayTeamId, durationMinutes, goalLimit, allowPenalties });
      if (created.homeTeamId !== nextHomeTeamId || created.awayTeamId !== nextAwayTeamId) {
        hydrateMatch(created, "live");
        setMessage("Ja existe outra partida em andamento. Ela foi aberta para voce.");
        return;
      }
      const started = created.status === "running" ? created : await startMatch(created.id);
      hydrateMatch(started);
      await refreshMatchHistory().catch((error) => {
        console.error("Nao foi possivel atualizar o historico", error);
      });
      setMessage(created.status === "running" ? "Partida em andamento carregada." : "Partida iniciada e salva no banco.");
    } catch (error) {
      console.error("Nao foi possivel iniciar a partida", error);
      setMessage("Nao foi possivel iniciar a partida.");
    } finally {
      setIsStarting(false);
    }
  }

  async function handleCreateAndStart() {
    await createAndStartMatch(homeTeamId, awayTeamId);
  }

  async function handleStartTournamentFixture(homeTeamId: string, awayTeamId: string, durationMinutes: number, goalLimit: number) {
    if (!drawEventId) {
      setMessage("Salve os times do dia antes de iniciar o torneio.");
      return null;
    }

    setIsStarting(true);
    setMessage("");
    try {
      const current = await loadCurrentMatch(drawEventId);
      if (current && current.status !== "finished") {
        setMessage("Finalize a partida em andamento antes de iniciar um jogo do torneio.");
        return null;
      }

      const created = await createMatch({
        drawEventId,
        homeTeamId,
        awayTeamId,
        durationMinutes,
        goalLimit,
        allowPenalties: false,
      });
      if (
        created.homeTeamId !== homeTeamId ||
        created.awayTeamId !== awayTeamId ||
        created.ruleLimit !== durationMinutes ||
        created.goalLimit !== goalLimit
      ) {
        hydrateMatch(created, "tournament");
        setMessage("Ja existe outra partida em andamento. Ela foi aberta para voce.");
        return null;
      }

      const started = created.status === "running" ? created : await startMatch(created.id);
      hydrateMatch(started, "tournament");
      let historyUpdated = true;
      await refreshMatchHistory().catch((error) => {
        console.error("Nao foi possivel atualizar o historico do torneio", error);
        historyUpdated = false;
      });
      setMessage(historyUpdated ? "Partida do torneio iniciada e salva." : "Partida iniciada, mas o historico ainda nao foi atualizado.");
      return started;
    } catch (error) {
      console.error("Nao foi possivel iniciar a partida do torneio", error);
      setMessage("Nao foi possivel iniciar a partida do torneio.");
      return null;
    } finally {
      setIsStarting(false);
    }
  }

  async function handleStartSuggestedMatch(suggestion: SuggestedMatch) {
    setHomeTeamId(suggestion.homeTeam.id || "");
    setAwayTeamId(suggestion.awayTeam.id || "");
    setScoringTeamId(suggestion.homeTeam.id || "");
    await createAndStartMatch(suggestion.homeTeam.id || "", suggestion.awayTeam.id || "");
  }

  async function handleGoal(assistPlayerKey: string | null): Promise<boolean> {
    if (!match || !scoringTeamId) return false;

    try {
      const elapsedMinute = Math.max(0, Math.floor(((match?.ruleLimit ?? durationMinutes) * 60 - remainingSeconds) / 60));
      const result = await addGoal({
        matchId: match.id,
        teamId: scoringTeamId,
        playerKey: scorerKey || null,
        assistPlayerKey: scorerKey ? assistPlayerKey : null,
        minute: elapsedMinute,
      });
      hydrateUpdatedMatch(result.match);
      if (result.match.status === "finished") {
        playMatchEndSound();
        navigator.vibrate?.([250, 120, 250]);
      }
      setScorerKey("");
      await refreshMatchHistory();
      await refreshStats();
      if (result.match.status === "finished") {
        setMessage("Gol registrado. Partida finalizada pelo limite configurado.");
      }
      return true;
    } catch (error) {
      console.error("Nao foi possivel registrar o gol", error);
      setMessage("Nao foi possivel registrar o gol.");
      return false;
    }
  }

  async function handleFinish() {
    if (!match) return;
    if (
      match.status === "running" &&
      remainingSeconds > 0 &&
      !(await confirm({
        title: "Finalizar partida",
        message: "Finalizar esta partida agora?",
        confirmLabel: "Finalizar",
        destructive: true,
      }))
    ) {
      return;
    }

    const finished = await finishMatch(match.id, { finishReason: "manual" });
    hydrateUpdatedMatch(finished);
    await refreshMatchHistory();
    await refreshStats();
    setMessage("Partida finalizada.");
  }

  async function handleFinishByTime() {
    if (!match) return;
    const confirmed = await confirm({
      title: "Saiu, acaba",
      message: "Finalizar a partida agora pelo tempo encerrado?",
      confirmLabel: "Finalizar",
    });
    if (!confirmed) return;

    const finished = await finishMatch(match.id, { finishReason: "time" });
    hydrateUpdatedMatch(finished);
    await refreshMatchHistory();
    await refreshStats();
    setMessage("Partida finalizada pelo tempo.");
  }

  async function handleDrawBothOut() {
    if (!match) return;
    const confirmed = await confirm({
      title: "Empate sai os dois",
      message: "Finalizar empatado e tirar os dois times?",
      confirmLabel: "Finalizar",
    });
    if (!confirmed) return;

    const finished = await finishMatch(match.id, { finishReason: "draw_both_out" });
    hydrateUpdatedMatch(finished);
    await refreshMatchHistory();
    await refreshStats();
    setMessage("Empate finalizado. Saem os dois times.");
  }

  async function handleAddExtraTime(minutes: number) {
    if (!match) return;
    const updated = await addExtraTime(match.id, minutes);
    hydrateUpdatedMatch(updated);
    setIsTimeUp(false);
    setMessage(`${minutes} minuto(s) de acrescimo adicionados.`);
  }

  async function handlePenaltyWinner(teamId: string) {
    if (!match) return;
    const confirmed = await confirm({
      title: "Decidir nos penaltis",
      message: "Finalizar a partida com esse vencedor nos penaltis?",
      confirmLabel: "Finalizar",
    });
    if (!confirmed) return;

    const finished = await finishMatch(match.id, { finishReason: "penalties", penaltyWinnerTeamId: teamId });
    hydrateUpdatedMatch(finished);
    await refreshMatchHistory();
    await refreshStats();
    setMessage("Partida decidida nos penaltis.");
  }

  async function handleRemoveGoal(goalId: string) {
    if (!match) return;
    if (
      !(await confirm({
        title: "Remover gol",
        message: "Remover este gol e recalcular o placar?",
        confirmLabel: "Remover",
        destructive: true,
      }))
    ) {
      return;
    }

    try {
      const updated = await removeGoal(match.id, goalId);
      hydrateUpdatedMatch(updated);
      await refreshMatchHistory();
      await refreshStats();
      setMessage("Gol removido e placar recalculado.");
    } catch (error) {
      console.error("Nao foi possivel remover o gol", error);
      setMessage("Nao foi possivel remover o gol.");
    }
  }

  const timeLabel = `${Math.floor(remainingSeconds / 60).toString().padStart(2, "0")}:${(remainingSeconds % 60)
    .toString()
    .padStart(2, "0")}`;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
          {initialTab === "tournament" ? "Dia de decisão" : "Central da rodada"}
        </p>
        <h2 className="mt-1 text-2xl font-black tracking-tight">
          {initialTab === "tournament" ? "Torneio dos Peladeiros" : "Jogo"}
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          {playableTeams.length} times disponíveis
        </p>
        {isLoading && <Alert className="mt-3">Carregando partida e histórico...</Alert>}
        {message && <Alert className="mt-3">{message}</Alert>}
      </div>

      {initialTab !== "tournament" && (
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/70 p-1.5 sm:grid-cols-4 sm:gap-1 sm:p-1">
          {MATCH_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => changeTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold transition-colors sm:flex-col sm:gap-1 sm:px-1 sm:text-[11px] ${
                tab === id ? "bg-emerald-500 text-zinc-950 shadow-sm" : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      )}

      {initialTab === "tournament" && tab === "tournament" && (
        <TournamentScreen
          key={drawEventId || "no-draw"}
          drawEventId={drawEventId}
          teams={playableTeams}
          matches={matchHistory}
          currentMatch={match}
          onStartFixture={handleStartTournamentFixture}
          onOpenMatch={(selected) => hydrateMatch(selected, "tournament")}
          liveMatchActions={{
            homeTeam: playableTeams.find((team) => team.id === match?.homeTeamId),
            awayTeam: playableTeams.find((team) => team.id === match?.awayTeamId),
            scoringTeamId,
            scorerKey,
            scorerOptions,
            timeLabel,
            isTimeUp,
            totalTeams: playableTeams.length,
            onScoringTeamChange: setScoringTeamId,
            onScorerChange: setScorerKey,
            onGoal: handleGoal,
            onFinish: handleFinish,
            onFinishByTime: handleFinishByTime,
            onDrawBothOut: handleDrawBothOut,
            onAddExtraTime: handleAddExtraTime,
            onPenaltyWinner: handlePenaltyWinner,
            onRemoveGoal: handleRemoveGoal,
          }}
        />
      )}

      {tab === "setup" && initialTab !== "tournament" && (
        <MatchSetupScreen
          drawEventId={drawEventId}
          teams={playableTeams}
          homeTeamId={homeTeamId}
          awayTeamId={awayTeamId}
          durationMinutes={durationMinutes}
          goalLimit={goalLimit}
          allowPenalties={allowPenalties}
          currentMatchStatus={match?.status}
          onHomeTeamChange={setHomeTeamId}
          onAwayTeamChange={setAwayTeamId}
          onDurationMinutesChange={setDurationMinutes}
          onGoalLimitChange={setGoalLimit}
          onAllowPenaltiesChange={setAllowPenalties}
          onRandomStart={handleRandomStart}
          onStart={handleCreateAndStart}
          isLoading={isLoading || isStarting}
        />
      )}

      {tab === "live" && (
        <LiveMatchScreen
          match={match}
          homeTeam={homeTeam}
          awayTeam={awayTeam}
          scoringTeamId={scoringTeamId}
          scorerKey={scorerKey}
          scorerOptions={scorerOptions}
          timeLabel={timeLabel}
          isTimeUp={isTimeUp}
          totalTeams={playableTeams.length}
          onScoringTeamChange={setScoringTeamId}
          onScorerChange={setScorerKey}
          onGoal={handleGoal}
          onFinish={handleFinish}
          onFinishByTime={handleFinishByTime}
          onDrawBothOut={handleDrawBothOut}
          onAddExtraTime={handleAddExtraTime}
          onPenaltyWinner={handlePenaltyWinner}
          onRemoveGoal={handleRemoveGoal}
        />
      )}

      {tab === "live" && match?.status === "finished" && <NextMatchSuggestion suggestion={nextSuggestion} onStart={handleStartSuggestedMatch} />}

      {tab === "history" && (
        <MatchHistoryScreen matches={matchHistory} teams={playableTeams} selectedMatchId={match?.id} onSelectMatch={(selected) => hydrateMatch(selected, "live")} />
      )}

      {tab === "stats" && (
        <StatsScreen
          stats={stats}
          startDate={statsStartDate}
          endDate={statsEndDate}
          error={statsError}
          onStartDateChange={setStatsStartDate}
          onEndDateChange={setStatsEndDate}
          onRefresh={refreshStats}
        />
      )}
      {confirmDialog}
    </div>
  );
}

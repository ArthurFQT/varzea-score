import { History, Play, Radio, Trophy } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LiveMatchScreen } from "../match/LiveMatchScreen";
import { MatchHistoryScreen } from "../match/MatchHistoryScreen";
import { MatchSetupScreen } from "../match/MatchSetupScreen";
import { NextMatchSuggestion, type SuggestedMatch } from "../match/NextMatchSuggestion";
import { StatsScreen } from "../match/StatsScreen";
import { Alert } from "../ui/Alert";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import type { MatchRecord, StatsSummary, Team } from "../../types/player";
import { addExtraTime, addGoal, createMatch, finishMatch, loadCurrentMatch, loadMatches, loadStats, removeGoal, startMatch } from "../../utils/matchApi";
import { playMatchEndSound } from "../../utils/sounds";

interface MatchPanelProps {
  drawEventId: string | null;
  teams: Team[];
}

type MatchTab = "setup" | "live" | "history" | "stats";

const MATCH_TABS: { id: MatchTab; label: string; icon: typeof Play }[] = [
  { id: "setup", label: "Comecar", icon: Play },
  { id: "live", label: "Ao vivo", icon: Radio },
  { id: "history", label: "Historico", icon: History },
  { id: "stats", label: "Stats", icon: Trophy },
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

export function MatchPanel({ drawEventId, teams }: MatchPanelProps) {
  const playableTeams = useMemo(() => teams.filter((team) => team.id), [teams]);
  const [tab, setTab] = useState<MatchTab>("setup");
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
  const [statsPeriod, setStatsPeriod] = useState<"day" | "month">("day");
  const [message, setMessage] = useState("");
  const [isTimeUp, setIsTimeUp] = useState(false);
  const timeEndSoundPlayedRef = useRef<string | null>(null);
  const { confirm, dialog: confirmDialog } = useConfirmDialog();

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
    setStats(await loadStats(statsPeriod));
  }, [statsPeriod]);

  function hydrateMatch(nextMatch: MatchRecord, nextTab: MatchTab = "live") {
    setMatch(nextMatch);
    setHomeTeamId(nextMatch.homeTeamId);
    setAwayTeamId(nextMatch.awayTeamId);
    setScoringTeamId(nextMatch.homeTeamId);
    setDurationMinutes(nextMatch.ruleLimit);
    setGoalLimit(nextMatch.goalLimit);
    setAllowPenalties(Boolean(nextMatch.allowPenalties));
    setTab(nextTab);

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

    loadCurrentMatch(drawEventId)
      .then((currentMatch) => {
        if (!active || !currentMatch) return;
        hydrateMatch(currentMatch, currentMatch.status === "running" ? "live" : "history");
        setMessage(currentMatch.status === "running" ? "Partida em andamento carregada." : "Ultima partida carregada.");
      })
      .catch((error) => {
        console.error("Nao foi possivel carregar a partida atual", error);
        if (active) setMessage("Nao foi possivel carregar a partida atual.");
      });

    void refreshMatchHistory();

    return () => {
      active = false;
    };
  }, [drawEventId, refreshMatchHistory]);

  useEffect(() => {
    void refreshStats().catch((error) => {
      console.error("Nao foi possivel carregar stats", error);
    });
  }, [refreshStats]);

  useEffect(() => {
    if (!match || match.status !== "running" || remainingSeconds <= 0) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [match, remainingSeconds]);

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

    try {
      const created = await createMatch({ drawEventId, homeTeamId: nextHomeTeamId, awayTeamId: nextAwayTeamId, durationMinutes, goalLimit, allowPenalties });
      const started = created.status === "running" ? created : await startMatch(created.id);
      hydrateMatch(started);
      await refreshMatchHistory();
      setMessage(created.status === "running" ? "Partida em andamento carregada." : "Partida iniciada e salva no banco.");
    } catch (error) {
      console.error("Nao foi possivel iniciar a partida", error);
      setMessage("Nao foi possivel iniciar a partida.");
    }
  }

  async function handleCreateAndStart() {
    await createAndStartMatch(homeTeamId, awayTeamId);
  }

  async function handleStartSuggestedMatch(suggestion: SuggestedMatch) {
    setHomeTeamId(suggestion.homeTeam.id || "");
    setAwayTeamId(suggestion.awayTeam.id || "");
    setScoringTeamId(suggestion.homeTeam.id || "");
    await createAndStartMatch(suggestion.homeTeam.id || "", suggestion.awayTeam.id || "");
  }

  async function handleGoal() {
    if (!match || !scoringTeamId) return;

    try {
      const elapsedMinute = Math.max(0, Math.floor((durationMinutes * 60 - remainingSeconds) / 60));
      const result = await addGoal({
        matchId: match.id,
        teamId: scoringTeamId,
        playerKey: scorerKey || null,
        minute: elapsedMinute,
      });
      hydrateMatch(result.match);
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
    } catch (error) {
      console.error("Nao foi possivel registrar o gol", error);
      setMessage("Nao foi possivel registrar o gol.");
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
    hydrateMatch(finished);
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
    hydrateMatch(finished);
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
    hydrateMatch(finished);
    await refreshMatchHistory();
    await refreshStats();
    setMessage("Empate finalizado. Saem os dois times.");
  }

  async function handleAddExtraTime(minutes: number) {
    if (!match) return;
    const updated = await addExtraTime(match.id, minutes);
    hydrateMatch(updated);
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
    hydrateMatch(finished);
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
      hydrateMatch(updated);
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
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-4">
      <div>
        <h2 className="font-semibold text-sm flex items-center gap-2">
          <Trophy size={15} className="text-emerald-400" />
          Jogo
        </h2>
        {message && <Alert className="mt-2">{message}</Alert>}
      </div>

      <div className="grid grid-cols-4 gap-1 rounded-lg bg-zinc-950 p-1">
        {MATCH_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-[11px] ${
              tab === id ? "bg-emerald-500 text-zinc-950" : "text-zinc-500"
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {tab === "setup" && (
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

      {tab === "stats" && <StatsScreen stats={stats} period={statsPeriod} onPeriodChange={setStatsPeriod} onRefresh={refreshStats} />}
      {confirmDialog}
    </div>
  );
}

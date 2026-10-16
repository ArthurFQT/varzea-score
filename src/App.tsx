import { CircleDot, ClipboardList, Database, Radio, Trophy, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PlayerDatabasePanel } from "./components/PlayerDatabasePanel";
import { StepIndicator } from "./components/StepIndicator";
import { PasteStep } from "./components/steps/PasteStep";
import { RatingsStep } from "./components/steps/RatingsStep";
import { ReviewStep } from "./components/steps/ReviewStep";
import { TeamsStep } from "./components/steps/TeamsStep";
import { MatchPanel } from "./components/steps/MatchPanel";
import { Alert } from "./components/ui/Alert";
import { useConfirmDialog } from "./hooks/useConfirmDialog";
import { usePlayerDatabase } from "./hooks/usePlayerDatabase";
import { usePromptDialog } from "./hooks/usePromptDialog";
import type { ParsedEntry, RatedPlayer, Stars, Step, Team } from "./types/player";
import { assignGoalkeepers, balanceOutfieldPlayers } from "./utils/balanceTeams";
import { loadCurrentDraw, saveDraw as persistDraw, replaceDrawTeams } from "./utils/drawApi";
import { loadCurrentMatch } from "./utils/matchApi";
import { normalize } from "./utils/normalize";
import { makeManualEntry, parseWhatsappList } from "./utils/parseWhatsappList";
import { buildShareText } from "./utils/shareText";

function recalculateTeam(team: Team): Team {
  return {
    ...team,
    totalStars: team.players.reduce((total, player) => total + (player.stars ?? 1), 0),
  };
}

function nameTeams(teams: Team[]): Team[] {
  return teams.map((team, index) => ({ ...team, name: team.name || `Time ${index + 1}` }));
}

function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start: start.toISOString(), end: end.toISOString() };
}

type Screen = "prepare" | "teams" | "match" | "tournament";

export default function App() {
  const [screen, setScreen] = useState<Screen>("prepare");
  const [step, setStep] = useState<Step>("paste");
  const [rawText, setRawText] = useState("");
  const [players, setPlayers] = useState<ParsedEntry[]>([]);
  const [goalkeepers, setGoalkeepers] = useState<ParsedEntry[]>([]);
  const [pendingStars, setPendingStars] = useState<Record<string, Stars>>({});
  const [playersPerTeam, setPlayersPerTeam] = useState(5);
  const [useGoalkeepers, setUseGoalkeepers] = useState(true);
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [drawEventId, setDrawEventId] = useState<string | null>(null);
  const [goalkeeperLeftover, setGoalkeeperLeftover] = useState<RatedPlayer[]>([]);
  const [copied, setCopied] = useState(false);
  const [showDbPanel, setShowDbPanel] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [dayLoadStatus, setDayLoadStatus] = useState("Buscando times do dia...");

  const { db, loaded: dbLoaded, error: dbError, rateMany, updateStars, removePlayer, importDatabase } = usePlayerDatabase();
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { prompt, dialog: promptDialog } = usePromptDialog();

  useEffect(() => {
    let active = true;
    const { start, end } = getTodayRange();

    async function loadDayState() {
      try {
        const saved = await loadCurrentDraw(start, end);
        if (!active) return;
        if (saved) {
          setTeams(saved.teams);
          setDrawEventId(saved.drawEventId);
          setPlayersPerTeam(saved.playersPerTeam || 5);
          setUseGoalkeepers(Boolean(saved.useGoalkeepers));
          setStep("teams");
          setScreen("teams");
          setDayLoadStatus("Times do dia carregados do Neon.");

          const currentMatch = await loadCurrentMatch(saved.drawEventId);
          if (!active) return;
          if (currentMatch?.status === "running") {
            setScreen("match");
            setDayLoadStatus("Partida em andamento carregada do Neon.");
          }
        } else {
          setDayLoadStatus("Nenhum sorteio salvo para hoje.");
        }
      } catch (error) {
        console.error("Nao foi possivel buscar os times do dia", error);
        if (active) setDayLoadStatus("Nao foi possivel buscar os times do dia.");
      }
    }

    void loadDayState();

    return () => {
      active = false;
    };
  }, []);

  function toRatedPlayer(entry: ParsedEntry): RatedPlayer {
    const key = normalize(entry.name);
    const record = db[key];
    const stars = pendingStars[key] ?? record?.stars ?? null;
    return { ...entry, key, stars };
  }

  const includedPlayers = useMemo(() => players.filter((p) => p.include), [players]);
  const includedGoalkeepers = useMemo(() => goalkeepers.filter((g) => g.include), [goalkeepers]);

  const ratedOutfield = useMemo(
    () => includedPlayers.map(toRatedPlayer),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [includedPlayers, db, pendingStars]
  );
  const ratedGoalkeepers = useMemo(
    () => includedGoalkeepers.map(toRatedPlayer),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [includedGoalkeepers, db, pendingStars]
  );

  const roster = useMemo(
    () => [...ratedOutfield, ...(useGoalkeepers ? ratedGoalkeepers : [])],
    [ratedOutfield, ratedGoalkeepers, useGoalkeepers]
  );

  function flashStatus(message: string, timeout = 2500) {
    setSaveStatus(message);
    window.setTimeout(() => setSaveStatus(""), timeout);
  }

  function openPrepareScreen() {
    if (step === "teams") {
      setStep(players.length > 0 || goalkeepers.length > 0 ? "ratings" : "paste");
    }
    setScreen("prepare");
  }

  function handleParse() {
    const { players: parsedPlayers, goalkeepers: parsedGoalkeepers } = parseWhatsappList(rawText);
    setPlayers(parsedPlayers);
    setGoalkeepers(parsedGoalkeepers);
    setStep("review");
  }

  async function handleConfirmRatings() {
    const unrated = roster.filter((p) => p.stars === null);
    const entries = unrated
      .filter((p) => pendingStars[p.key])
      .map((p) => ({ key: p.key, name: p.name, stars: pendingStars[p.key] }));

    try {
      await rateMany(entries);
      flashStatus("Notas salvas no banco.");
      setStep("teams");
      setScreen("teams");
    } catch (error) {
      console.error("Nao foi possivel salvar as notas", error);
      flashStatus("Nao foi possivel salvar as notas.", 3500);
    }
  }

  async function handleGenerateTeams() {
    if (
      teams &&
      !(await confirm({
        title: "Sortear de novo",
        message: "Isso vai substituir os times atuais do dia. As partidas ja salvas continuam no historico.",
        confirmLabel: "Sortear",
      }))
    ) {
      return;
    }

    const outfield: RatedPlayer[] = ratedOutfield.map((p) => ({ ...p, stars: p.stars ?? 1 }));
    const outfieldTeams = balanceOutfieldPlayers(outfield, playersPerTeam);
    let nextTeams = outfieldTeams;

    if (useGoalkeepers && ratedGoalkeepers.length > 0) {
      const gks: RatedPlayer[] = ratedGoalkeepers.map((p) => ({ ...p, stars: p.stars ?? 1 }));
      const assigned = assignGoalkeepers(outfieldTeams, gks);
      nextTeams = assigned.teams;
      setGoalkeeperLeftover(assigned.leftover);
    } else {
      setGoalkeeperLeftover([]);
    }

    nextTeams = nameTeams(nextTeams.map(recalculateTeam));
    setTeams(nextTeams);
    setDrawEventId(null);
    flashStatus("Salvando sorteio no Neon...");

    try {
      const saved = await persistDraw({
        title: `Pelada ${new Date().toLocaleDateString("pt-BR")}`,
        playersPerTeam,
        useGoalkeepers,
        teams: nextTeams,
      });
      setTeams(saved.teams);
      setDrawEventId(saved.drawEventId);
      setDayLoadStatus("Times do dia carregados do Neon.");
      flashStatus("Sorteio e times salvos no Neon.");
    } catch (error) {
      console.error("Nao foi possivel salvar o sorteio", error);
      flashStatus("Times sorteados, mas nao salvos no banco.", 4000);
    }
  }

  function handleMovePlayer(fromTeamIndex: number, playerId: string, toTeamIndex: number) {
    if (!teams || fromTeamIndex === toTeamIndex) return;

    setTeams((current) => {
      if (!current) return current;
      const next = current.map((team) => ({ ...team, players: [...team.players] }));
      const playerIndex = next[fromTeamIndex].players.findIndex((player) => player.id === playerId);
      if (playerIndex < 0) return current;

      const [player] = next[fromTeamIndex].players.splice(playerIndex, 1);
      next[toTeamIndex].players.push(player);
      if (next[fromTeamIndex].captainPlayerKey === player.key) {
        next[fromTeamIndex].captainPlayerKey = null;
      }

      return next.map(recalculateTeam);
    });
    flashStatus("Edicao local feita. Salve para gravar no Neon.", 3500);
  }

  function handleTeamNameChange(teamIndex: number, name: string) {
    setTeams((current) =>
      current?.map((team, index) => index === teamIndex ? { ...team, name } : team) || current
    );
  }

  function handleCaptainChange(teamIndex: number, captainPlayerKey: string | null) {
    setTeams((current) =>
      current?.map((team, index) => index === teamIndex ? { ...team, captainPlayerKey } : team) || current
    );
  }

  async function handleSaveTeamEdits() {
    if (!drawEventId || !teams) {
      flashStatus("Sorteie e salve os times antes de gravar edicoes.", 3500);
      return;
    }

    try {
      const saved = await replaceDrawTeams(
        drawEventId,
        teams.map((team, index) => ({
          ...recalculateTeam(team),
          name: team.name?.trim() || `Time ${index + 1}`,
        }))
      );
      setTeams(saved.teams);
      flashStatus("Edicoes salvas no Neon.");
    } catch (error) {
      console.error("Nao foi possivel salvar edicoes dos times", error);
      flashStatus(error instanceof Error ? error.message : "Nao foi possivel salvar as edicoes.", 4000);
    }
  }

  async function handleAddPlayerToTeam(teamIndex: number, name: string, stars: Stars) {
    if (!drawEventId || !teams?.[teamIndex]) {
      flashStatus("Sorteie e salve os times antes de adicionar jogador.", 3500);
      return;
    }

    const key = normalize(name);
    const alreadyInTeam = teams.some(
      (team) => team.players.some((player) => player.key === key) || team.goalkeeper?.key === key
    );

    if (alreadyInTeam) {
      flashStatus("Esse jogador ja esta em um time.", 3000);
      return;
    }

    const playerName = db[key]?.name || name.trim();
    const player: RatedPlayer = {
      id: key,
      key,
      name: playerName,
      stars,
      isPago: true,
      hasCheck: true,
      include: true,
      raw: playerName,
    };

    const nextTeams = teams.map((team, index) =>
      index === teamIndex ? recalculateTeam({ ...team, players: [...team.players, player] }) : team
    );

    setTeams(nextTeams);
    flashStatus("Adicionando jogador e salvando no Neon...");

    try {
      await rateMany([{ key, name: playerName, stars }]);
      const saved = await replaceDrawTeams(drawEventId, nextTeams.map(recalculateTeam));
      setTeams(saved.teams);
      flashStatus(`${playerName} adicionado e salvo.`);
    } catch (error) {
      console.error("Nao foi possivel adicionar jogador ao time", error);
      setTeams(teams);
      flashStatus("Nao foi possivel salvar o novo jogador.", 4000);
    }
  }

  async function handleAddTeam(name: string) {
    if (!drawEventId || !teams) {
      flashStatus("Sorteie e salve os times antes de criar outro time.", 3500);
      return;
    }

    const nextTeam: Team = {
      name: name.trim() || `Time ${teams.length + 1}`,
      players: [],
      totalStars: 0,
      goalkeeper: null,
    };
    const nextTeams = [...teams, nextTeam];

    setTeams(nextTeams);
    flashStatus("Criando time e salvando no Neon...");

    try {
      const saved = await replaceDrawTeams(drawEventId, nextTeams.map(recalculateTeam));
      setTeams(saved.teams);
      flashStatus(`${nextTeam.name} criado e salvo.`);
    } catch (error) {
      console.error("Nao foi possivel criar novo time", error);
      setTeams(teams);
      flashStatus("Nao foi possivel salvar o novo time.", 4000);
    }
  }

  async function handleCopy() {
    if (!teams) return;
    const text = buildShareText(teams, useGoalkeepers);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Nao foi possivel copiar", error);
    }
  }

  async function addManualPlayer() {
    const name = await prompt({
      title: "Adicionar jogador",
      label: "Nome do jogador",
      placeholder: "Ex: Lucas",
    });
    if (!name?.trim()) return;
    setPlayers((prev) => [...prev, makeManualEntry(name)]);
  }

  async function addManualGoalkeeper() {
    const name = await prompt({
      title: "Adicionar goleiro",
      label: "Nome do goleiro",
      placeholder: "Ex: Rafael",
    });
    if (!name?.trim()) return;
    setGoalkeepers((prev) => [...prev, makeManualEntry(name)]);
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 text-zinc-100">
      <div
        className="pitch-backdrop pointer-events-none absolute inset-x-0 top-0 h-[560px]"
      />
      <div className="relative mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
        <header className="app-card mb-5 flex items-center justify-between gap-3 rounded-2xl p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 sm:size-14">
              <CircleDot size={27} strokeWidth={2.4} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400">Futebol de comunidade</p>
              <h1 className="mt-0.5 truncate text-xl font-black tracking-tight sm:text-2xl">Sorteio da Pelada</h1>
              <p className="mt-0.5 hidden text-sm text-zinc-500 sm:block">Escalação, rodada e resenha no mesmo lugar.</p>
            </div>
          </div>
          <button
            onClick={() => setShowDbPanel((s) => !s)}
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-zinc-700/70 bg-zinc-800/70 px-3 text-xs font-semibold text-zinc-300 hover:border-zinc-600 hover:bg-zinc-700/80"
          >
            <Database size={14} />
            <span className="hidden sm:inline">Banco de jogadores</span>
          </button>
        </header>

        <nav aria-label="Navegação principal" className="mb-5 grid grid-cols-4 gap-1 rounded-2xl border border-zinc-800/90 bg-zinc-900/80 p-1.5 sm:gap-2 sm:p-2">
          <button
            onClick={openPrepareScreen}
            aria-current={screen === "prepare" ? "page" : undefined}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-1.5 py-2 text-[11px] font-bold sm:gap-2 sm:px-3 sm:text-sm ${
              screen === "prepare" ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-950/30" : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            }`}
          >
            <ClipboardList size={16} />
            <span>Preparar</span>
          </button>
          <button
            onClick={() => {
              setStep("teams");
              setScreen("teams");
            }}
            aria-current={screen === "teams" ? "page" : undefined}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-1.5 py-2 text-[11px] font-bold sm:gap-2 sm:px-3 sm:text-sm ${
              screen === "teams" ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-950/30" : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            }`}
          >
            <UsersRound size={16} />
            <span>Times</span>
          </button>
          <button
            onClick={() => setScreen("match")}
            aria-current={screen === "match" ? "page" : undefined}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-1.5 py-2 text-[11px] font-bold sm:gap-2 sm:px-3 sm:text-sm ${
              screen === "match" ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-950/30" : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            }`}
          >
            <Radio size={16} />
            <span>Jogo</span>
          </button>
          <button
            onClick={() => setScreen("tournament")}
            aria-current={screen === "tournament" ? "page" : undefined}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-1.5 py-2 font-medium sm:gap-2 sm:px-3 ${
              screen === "tournament" ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-950/30" : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            }`}
          >
            <Trophy size={16} />
            <span className="text-[11px] font-bold sm:text-sm">Torneio</span>
          </button>
        </nav>

        {dayLoadStatus && <Alert className="mb-4">{dayLoadStatus}</Alert>}

        {showDbPanel && (
          <PlayerDatabasePanel
            db={db}
            onUpdateStars={updateStars}
            onRemove={removePlayer}
            onImport={importDatabase}
            onClose={() => setShowDbPanel(false)}
          />
        )}

        {dbError && (
          <Alert tone="warning" className="mb-4">
            {dbError} Rode a API com npm run dev.
          </Alert>
        )}

        {screen === "prepare" && <StepIndicator current={step} />}

        {screen === "prepare" && step === "paste" && <PasteStep value={rawText} onChange={setRawText} onSubmit={handleParse} />}

        {screen === "prepare" && step === "review" && (
          <ReviewStep
            players={players}
            goalkeepers={goalkeepers}
            onPlayersChange={setPlayers}
            onGoalkeepersChange={setGoalkeepers}
            onAddPlayer={addManualPlayer}
            onAddGoalkeeper={addManualGoalkeeper}
            onBack={() => setStep("paste")}
            onNext={() => setStep("ratings")}
          />
        )}

        {screen === "prepare" && step === "ratings" && dbLoaded && (
          <RatingsStep
            roster={roster}
            pendingStars={pendingStars}
            onPendingStarsChange={(key, stars) => setPendingStars((prev) => ({ ...prev, [key]: stars }))}
            saveStatus={saveStatus}
            onBack={() => setStep("review")}
            onConfirm={handleConfirmRatings}
          />
        )}

        {screen === "teams" && (
          <TeamsStep
            playersPerTeam={playersPerTeam}
            onPlayersPerTeamChange={setPlayersPerTeam}
            goalkeepers={ratedGoalkeepers}
            useGoalkeepers={useGoalkeepers}
            onUseGoalkeepersChange={setUseGoalkeepers}
            outfieldCount={ratedOutfield.length}
            teams={teams}
            playerDatabase={db}
            drawEventId={drawEventId}
            goalkeeperLeftover={goalkeeperLeftover}
            copied={copied}
            saveStatus={saveStatus}
            onGenerate={handleGenerateTeams}
            onCopy={handleCopy}
            onMovePlayer={handleMovePlayer}
            onTeamNameChange={handleTeamNameChange}
            onCaptainChange={handleCaptainChange}
            onAddPlayerToTeam={handleAddPlayerToTeam}
            onAddTeam={handleAddTeam}
            onSaveEdits={handleSaveTeamEdits}
            onGoToMatch={() => setScreen("match")}
            onBack={() => {
              setStep("ratings");
              setScreen("prepare");
            }}
          />
        )}

        {(screen === "match" || screen === "tournament") && (
          <MatchPanel drawEventId={drawEventId} teams={teams || []} initialTab={screen === "tournament" ? "tournament" : "setup"} />
        )}
        {confirmDialog}
        {promptDialog}
      </div>
    </div>
  );
}

import { Database } from "lucide-react";
import { useMemo, useState } from "react";
import { PlayerDatabasePanel } from "./components/PlayerDatabasePanel";
import { StepIndicator } from "./components/StepIndicator";
import { PasteStep } from "./components/steps/PasteStep";
import { RatingsStep } from "./components/steps/RatingsStep";
import { ReviewStep } from "./components/steps/ReviewStep";
import { TeamsStep } from "./components/steps/TeamsStep";
import { usePlayerDatabase } from "./hooks/usePlayerDatabase";
import type { ParsedEntry, RatedPlayer, Stars, Step, Team } from "./types/player";
import { assignGoalkeepers, balanceOutfieldPlayers } from "./utils/balanceTeams";
import { normalize } from "./utils/normalize";
import { makeManualEntry, parseWhatsappList } from "./utils/parseWhatsappList";
import { buildShareText } from "./utils/shareText";

export default function App() {
  const [step, setStep] = useState<Step>("paste");
  const [rawText, setRawText] = useState("");
  const [players, setPlayers] = useState<ParsedEntry[]>([]);
  const [goalkeepers, setGoalkeepers] = useState<ParsedEntry[]>([]);
  const [pendingStars, setPendingStars] = useState<Record<string, Stars>>({});
  const [playersPerTeam, setPlayersPerTeam] = useState(5);
  const [useGoalkeepers, setUseGoalkeepers] = useState(true);
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [goalkeeperLeftover, setGoalkeeperLeftover] = useState<RatedPlayer[]>([]);
  const [copied, setCopied] = useState(false);
  const [showDbPanel, setShowDbPanel] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  const { db, loaded: dbLoaded, rateMany, updateStars, removePlayer, importDatabase } = usePlayerDatabase();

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

  function handleParse() {
    const { players: parsedPlayers, goalkeepers: parsedGoalkeepers } = parseWhatsappList(rawText);
    setPlayers(parsedPlayers);
    setGoalkeepers(parsedGoalkeepers);
    setStep("review");
  }

  function handleConfirmRatings() {
    const unrated = roster.filter((p) => p.stars === null);
    const entries = unrated
      .filter((p) => pendingStars[p.key])
      .map((p) => ({ key: p.key, name: p.name, stars: pendingStars[p.key] }));
    rateMany(entries);
    setSaveStatus("Notas salvas ✓");
    setTimeout(() => setSaveStatus(""), 2500);
    setStep("teams");
  }

  function handleGenerateTeams() {
    const outfield: RatedPlayer[] = ratedOutfield.map((p) => ({ ...p, stars: p.stars ?? 1 }));
    const outfieldTeams = balanceOutfieldPlayers(outfield, playersPerTeam);

    if (useGoalkeepers && ratedGoalkeepers.length > 0) {
      const gks: RatedPlayer[] = ratedGoalkeepers.map((p) => ({ ...p, stars: p.stars ?? 1 }));
      const { teams: withGoalkeepers, leftover } = assignGoalkeepers(outfieldTeams, gks);
      setTeams(withGoalkeepers);
      setGoalkeeperLeftover(leftover);
    } else {
      setTeams(outfieldTeams);
      setGoalkeeperLeftover([]);
    }
  }

  async function handleCopy() {
    if (!teams) return;
    const text = buildShareText(teams, useGoalkeepers);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Não foi possível copiar", error);
    }
  }

  function addManualPlayer() {
    const name = window.prompt("Nome do jogador:");
    if (!name?.trim()) return;
    setPlayers((prev) => [...prev, makeManualEntry(name)]);
  }

  function addManualGoalkeeper() {
    const name = window.prompt("Nome do goleiro:");
    if (!name?.trim()) return;
    setGoalkeepers((prev) => [...prev, makeManualEntry(name)]);
  }

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 relative overflow-x-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: 0.05,
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 39px, #22c55e 39px, #22c55e 40px)",
        }}
      />
      <div className="relative max-w-2xl mx-auto px-4 py-6 sm:py-10">
        <header className="mb-6 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
              <span className="text-emerald-400">⚽</span> Sorteio da Pelada
            </h1>
            <p className="text-zinc-500 text-sm mt-1">
              Cole a lista, confira quem pagou, avalie quem falta e gere times equilibrados.
            </p>
          </div>
          <button
            onClick={() => setShowDbPanel((s) => !s)}
            className="shrink-0 flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 transition-colors"
          >
            <Database size={14} />
            <span className="hidden sm:inline">Jogadores</span>
          </button>
        </header>

        {showDbPanel && (
          <PlayerDatabasePanel
            db={db}
            onUpdateStars={updateStars}
            onRemove={removePlayer}
            onImport={importDatabase}
            onClose={() => setShowDbPanel(false)}
          />
        )}

        <StepIndicator current={step} />

        {step === "paste" && <PasteStep value={rawText} onChange={setRawText} onSubmit={handleParse} />}

        {step === "review" && (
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

        {step === "ratings" && dbLoaded && (
          <RatingsStep
            roster={roster}
            pendingStars={pendingStars}
            onPendingStarsChange={(key, stars) => setPendingStars((prev) => ({ ...prev, [key]: stars }))}
            saveStatus={saveStatus}
            onBack={() => setStep("review")}
            onConfirm={handleConfirmRatings}
          />
        )}

        {step === "teams" && (
          <TeamsStep
            playersPerTeam={playersPerTeam}
            onPlayersPerTeamChange={setPlayersPerTeam}
            goalkeepers={ratedGoalkeepers}
            useGoalkeepers={useGoalkeepers}
            onUseGoalkeepersChange={setUseGoalkeepers}
            outfieldCount={ratedOutfield.length}
            teams={teams}
            goalkeeperLeftover={goalkeeperLeftover}
            copied={copied}
            onGenerate={handleGenerateTeams}
            onCopy={handleCopy}
            onBack={() => setStep("ratings")}
          />
        )}
      </div>
    </div>
  );
}

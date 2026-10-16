import { useMemo, useState, type ComponentProps } from "react";
import { UsersRound } from "lucide-react";
import type { MatchRecord, Team } from "../../types/player";
import { buildTournamentFixtures, calculateTournamentStandings, type TournamentFixture } from "../../utils/tournament";
import { Alert } from "../ui/Alert";
import { LiveMatchScreen } from "./LiveMatchScreen";
import { TournamentFixtureList } from "./TournamentFixtureList";
import { TournamentHeader } from "./TournamentHeader";
import { TournamentStandings } from "./TournamentStandings";

interface StoredTournament {
  teamIds: string[];
  fixtureMatchIds: Record<string, string>;
  durationMinutes: number;
  finalDurationMinutes: number;
  goalLimit: number;
}

type LiveMatchActions = Omit<ComponentProps<typeof LiveMatchScreen>, "match">;

function isStoredTournament(value: unknown): value is StoredTournament {
  if (!value || typeof value !== "object" || !("teamIds" in value) || !Array.isArray(value.teamIds)) return false;
  if (!("fixtureMatchIds" in value) || !value.fixtureMatchIds || typeof value.fixtureMatchIds !== "object") return false;
  const settings = value as Partial<StoredTournament>;
  return value.teamIds.every((id) => typeof id === "string") &&
    Object.entries(value.fixtureMatchIds).every(([key, id]) => typeof key === "string" && typeof id === "string") &&
    (settings.durationMinutes === undefined || (Number.isInteger(settings.durationMinutes) && settings.durationMinutes >= 1 && settings.durationMinutes <= 120)) &&
    (settings.finalDurationMinutes === undefined || (Number.isInteger(settings.finalDurationMinutes) && settings.finalDurationMinutes >= 1 && settings.finalDurationMinutes <= 120)) &&
    (settings.goalLimit === undefined || (Number.isInteger(settings.goalLimit) && settings.goalLimit >= 1 && settings.goalLimit <= 30));
}

const DEFAULT_TOURNAMENT: StoredTournament = {
  teamIds: [],
  fixtureMatchIds: {},
  durationMinutes: 10,
  finalDurationMinutes: 20,
  goalLimit: 30,
};

interface TournamentScreenProps {
  drawEventId: string | null;
  teams: Team[];
  matches: MatchRecord[];
  currentMatch: MatchRecord | null;
  liveMatchActions: LiveMatchActions;
  onStartFixture: (homeTeamId: string, awayTeamId: string, durationMinutes: number, goalLimit: number) => Promise<MatchRecord | null>;
  onOpenMatch: (match: MatchRecord) => void;
}

function getStoredTournament(drawEventId: string | null, teams: Team[]): StoredTournament {
  const validTeams = teams.filter((team) => team.id && team.players.length + Number(Boolean(team.goalkeeper)) === 5);
  if (!drawEventId) return { ...DEFAULT_TOURNAMENT };

  const saved = window.localStorage.getItem(`tournament:${drawEventId}`);
  if (saved) {
    const parsed: unknown = JSON.parse(saved);
    if (isStoredTournament(parsed)) {
      return {
        teamIds: parsed.teamIds.filter((id) => validTeams.some((team) => team.id === id)).slice(0, 4),
        fixtureMatchIds: Object.fromEntries(
          Object.entries(parsed.fixtureMatchIds).filter(
            ([fixtureId, matchId]) =>
              ["group-1", "group-2", "group-3", "group-4", "group-5", "group-6", "final"].includes(fixtureId) &&
              typeof matchId === "string"
          )
        ),
        durationMinutes: parsed.durationMinutes ?? DEFAULT_TOURNAMENT.durationMinutes,
        finalDurationMinutes: parsed.finalDurationMinutes ?? DEFAULT_TOURNAMENT.finalDurationMinutes,
        goalLimit: parsed.goalLimit ?? DEFAULT_TOURNAMENT.goalLimit,
      };
    }
    throw new Error("Os dados locais do torneio estao em formato invalido.");
  }

  return { ...DEFAULT_TOURNAMENT, teamIds: validTeams.slice(0, 4).map((team) => team.id || "") };
}

function loadTournament(drawEventId: string | null, teams: Team[]) {
  try {
    return { value: getStoredTournament(drawEventId, teams), error: "" };
  } catch (error) {
    console.error("Nao foi possivel carregar o torneio salvo", error);
    return { value: { ...DEFAULT_TOURNAMENT }, error: "Nao foi possivel carregar os dados locais do torneio." };
  }
}

export function TournamentScreen({
  drawEventId,
  teams,
  matches,
  currentMatch,
  liveMatchActions,
  onStartFixture,
  onOpenMatch,
}: TournamentScreenProps) {
  const [initialTournament] = useState(() => loadTournament(drawEventId, teams));
  const [tournament, setTournament] = useState(initialTournament.value);
  const [storageError, setStorageError] = useState(initialTournament.error);
  const [actionError, setActionError] = useState("");

  function saveTournament(next: StoredTournament) {
    setTournament(next);
    if (!drawEventId) return;
    try {
      window.localStorage.setItem(`tournament:${drawEventId}`, JSON.stringify(next));
      setStorageError("");
    } catch (error) {
      console.error("Nao foi possivel salvar os dados locais do torneio", error);
      setStorageError("Nao foi possivel salvar os vinculos do torneio neste navegador.");
    }
  }

  const validTeams = useMemo(
    () => teams.filter((team) => team.id && team.players.length + Number(Boolean(team.goalkeeper)) === 5),
    [teams]
  );
  const selectedTeams = useMemo(
    () => tournament.teamIds.map((id) => validTeams.find((team) => team.id === id)).filter((team): team is Team => Boolean(team)),
    [tournament.teamIds, validTeams]
  );
  const fixtures = useMemo(
    () =>
      buildTournamentFixtures(
        selectedTeams.map((team) => team.id || ""),
        tournament.durationMinutes,
        tournament.finalDurationMinutes
      ),
    [selectedTeams, tournament.durationMinutes, tournament.finalDurationMinutes]
  );
  const matchesByFixture = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(tournament.fixtureMatchIds)
          .map(([fixtureId, matchId]) => [
            fixtureId,
            matches.find((match) => match.id === matchId) || (currentMatch?.id === matchId ? currentMatch : undefined),
          ])
          .filter((entry): entry is [string, MatchRecord] => Boolean(entry[1]))
      ),
    [currentMatch, matches, tournament.fixtureMatchIds]
  );
  const standings = useMemo(
    () => calculateTournamentStandings(selectedTeams, fixtures, matchesByFixture),
    [fixtures, matchesByFixture, selectedTeams]
  );
  const classificationFixtures = fixtures.filter((fixture) => !fixture.isFinal);
  const allClassificationFinished = classificationFixtures.every(
    (fixture) => matchesByFixture[fixture.id]?.status === "finished"
  );
  const activeTournamentMatch = currentMatch && Object.values(tournament.fixtureMatchIds).includes(currentMatch.id) ? currentMatch : null;
  const finalParticipants = standings.slice(0, 2);
  const hasStarted = Object.keys(tournament.fixtureMatchIds).length > 0;

  function toggleTeam(teamId: string) {
    const selected = tournament.teamIds.includes(teamId)
      ? tournament.teamIds.filter((id) => id !== teamId)
      : tournament.teamIds.length < 4
        ? [...tournament.teamIds, teamId]
        : tournament.teamIds;
    saveTournament({ ...tournament, teamIds: selected });
  }

  function updateRule(rule: "durationMinutes" | "finalDurationMinutes" | "goalLimit", value: number) {
    if (hasStarted) return;
    saveTournament({ ...tournament, [rule]: value });
  }

  async function startFixture(fixture: TournamentFixture) {
    setActionError("");
    const homeTeamId = fixture.isFinal ? finalParticipants[0]?.team.id : fixture.homeTeamId;
    const awayTeamId = fixture.isFinal ? finalParticipants[1]?.team.id : fixture.awayTeamId;
    if (!homeTeamId || !awayTeamId) return;

    try {
      const match = await onStartFixture(homeTeamId, awayTeamId, fixture.durationMinutes, tournament.goalLimit);
      if (!match) return;
      saveTournament({ ...tournament, fixtureMatchIds: { ...tournament.fixtureMatchIds, [fixture.id]: match.id } });
    } catch (error) {
      console.error("Nao foi possivel iniciar o jogo do torneio", error);
      setActionError("Nao foi possivel iniciar esta partida do torneio.");
    }
  }

  const runningTournamentFixture =
    activeTournamentMatch?.status === "running"
      ? fixtures.find((fixture) => matchesByFixture[fixture.id]?.id === activeTournamentMatch.id)
      : undefined;

  return (
    <div className="space-y-4">
      <TournamentHeader
        durationMinutes={tournament.durationMinutes}
        finalDurationMinutes={tournament.finalDurationMinutes}
      />

      {!drawEventId && <Alert tone="warning">Salve os times do dia antes de configurar o torneio.</Alert>}
      {validTeams.length < 4 && (
        <Alert tone="warning">
          O torneio precisa de 4 times com exatamente 5 jogadores cada. No momento, {validTeams.length} time(s) atendem a regra.
        </Alert>
      )}
      {storageError && <Alert tone="warning">{storageError}</Alert>}
      {actionError && <Alert tone="warning">{actionError}</Alert>}

      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
        <h3 className="mb-3 text-sm font-semibold">Configuracao das partidas</h3>
        <div className="grid grid-cols-2 gap-3">
          <NumberSetting
            label="Classificatorias (min)"
            value={tournament.durationMinutes}
            min={1}
            max={120}
            disabled={hasStarted}
            onChange={(value) => updateRule("durationMinutes", value)}
          />
          <NumberSetting
            label="Final (minutos totais)"
            value={tournament.finalDurationMinutes}
            min={1}
            max={120}
            disabled={hasStarted}
            onChange={(value) => updateRule("finalDurationMinutes", value)}
          />
          <NumberSetting
            label="Limite de gols"
            value={tournament.goalLimit}
            min={1}
            max={30}
            disabled={hasStarted}
            onChange={(value) => updateRule("goalLimit", value)}
          />
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          A partida termina quando atingir o tempo ou o limite de gols. Padrao: 10 min, final de 20 min e 30 gols.
        </p>
        {hasStarted && <p className="mt-1 text-xs text-amber-300">As regras ficam bloqueadas depois de iniciar o torneio.</p>}
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><UsersRound size={16} /> Times do torneio</h3>
          <span className="text-xs text-zinc-500">{selectedTeams.length}/4 selecionados</span>
        </div>
        <div className="space-y-2">
          {validTeams.map((team) => {
            const selected = tournament.teamIds.includes(team.id || "");
            const slot = tournament.teamIds.indexOf(team.id || "");
            return (
              <label key={team.id} className="flex min-h-12 items-center gap-3 rounded-lg border border-zinc-800 px-3 py-2">
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={!drawEventId || (hasStarted && !selected) || (tournament.teamIds.length === 4 && !selected)}
                  onChange={() => toggleTeam(team.id || "")}
                  className="h-5 w-5 accent-emerald-500"
                />
                <span className="flex-1 text-sm">{team.name || "Time"}</span>
                {selected && <span className="text-xs font-semibold text-emerald-400">Time {String.fromCharCode(65 + slot)}</span>}
              </label>
            );
          })}
        </div>
        {hasStarted && <p className="mt-2 text-xs text-zinc-500">A selecao fica bloqueada depois do inicio do torneio.</p>}
      </section>

      {activeTournamentMatch?.status === "running" && runningTournamentFixture && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Partida em andamento · {runningTournamentFixture.label}</h3>
          <LiveMatchScreen match={activeTournamentMatch} {...liveMatchActions} isTournamentMatch />
        </section>
      )}

      {selectedTeams.length === 4 && (
        <>
          <TournamentStandings standings={standings} />
          <TournamentFixtureList
            fixtures={fixtures}
            selectedTeams={selectedTeams}
            standings={standings}
            matchesByFixture={matchesByFixture}
            allClassificationFinished={allClassificationFinished}
            hasUnfinishedMatch={Boolean(currentMatch && currentMatch.status !== "finished")}
            drawEventId={drawEventId}
            goalLimit={tournament.goalLimit}
            onStart={(fixture) => void startFixture(fixture)}
            onOpenMatch={onOpenMatch}
          />
        </>
      )}

      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-400">
        <h3 className="mb-2 font-semibold text-zinc-200">Regulamento e cronograma</h3>
        <p>Vitoria: 3 pontos · empate: 1 ponto para cada · derrota: 0 pontos. Cronometro corrido, sem pausa. A duracao da final e configuravel.</p>
        <p className="mt-2">00–60 min: classificatoria · 60–75 min: descanso e classificacao · 75–95 min: final · 95–120 min: premiacao e margem.</p>
      </section>
    </div>
  );
}

function NumberSetting({
  label,
  value,
  min,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className="text-xs text-zinc-500">
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Math.min(max, Math.max(min, Number(event.target.value) || min)))}
        className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-3 text-base text-zinc-100 disabled:opacity-60"
      />
    </label>
  );
}

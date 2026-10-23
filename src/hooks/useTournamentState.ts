import { useMemo, useState } from "react";
import type { MatchRecord, Team } from "../types/player";
import { buildTournamentFixtures, calculateTournamentStandings, type TournamentFixture } from "../utils/tournament";

interface StoredTournament {
  teamIds: string[];
  fixtureMatchIds: Record<string, string>;
  durationMinutes: number;
  finalDurationMinutes: number;
  goalLimit: number;
}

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

interface UseTournamentStateOptions {
  drawEventId: string | null;
  teams: Team[];
  matches: MatchRecord[];
  currentMatch: MatchRecord | null;
  onStartFixture: (homeTeamId: string, awayTeamId: string, durationMinutes: number, goalLimit: number) => Promise<MatchRecord | null>;
}

export function useTournamentState({ drawEventId, teams, matches, currentMatch, onStartFixture }: UseTournamentStateOptions) {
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
  const runningTournamentFixture =
    activeTournamentMatch?.status === "running"
      ? fixtures.find((fixture) => matchesByFixture[fixture.id]?.id === activeTournamentMatch.id)
      : undefined;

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

  return {
    tournament,
    storageError,
    actionError,
    validTeams,
    selectedTeams,
    fixtures,
    matchesByFixture,
    standings,
    allClassificationFinished,
    activeTournamentMatch,
    hasStarted,
    runningTournamentFixture,
    toggleTeam,
    updateRule,
    startFixture,
  };
}

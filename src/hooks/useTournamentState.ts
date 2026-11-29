import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MatchRecord, Team } from "../types/player";
import {
  MAX_TOURNAMENT_TEAMS,
  MIN_TOURNAMENT_TEAMS,
  buildTournamentFixtures,
  calculateTournamentStandings,
  type TournamentFixture,
} from "../utils/tournament";
import * as tournamentApi from "../utils/tournamentApi";
import { clearLegacyTournament, readLegacyTournament } from "../utils/tournamentMigration";

type State = tournamentApi.TournamentState;

const DEFAULT: Omit<State, "drawEventId"> = {
  teamIds: [],
  legs: "single",
  finalStage: "final",
  groupDurationMinutes: 10,
  finalDurationMinutes: 20,
  goalLimit: 30,
  fixtureMatchIds: {},
};

interface UseTournamentStateOptions {
  drawEventId: string | null;
  teams: Team[];
  matches: MatchRecord[];
  currentMatch: MatchRecord | null;
  onStartFixture: (
    homeTeamId: string,
    awayTeamId: string,
    durationMinutes: number,
    goalLimit: number
  ) => Promise<MatchRecord | null>;
}

export function useTournamentState({
  drawEventId,
  teams,
  matches,
  currentMatch,
  onStartFixture,
}: UseTournamentStateOptions) {
  const [tournament, setTournament] = useState<State>({ drawEventId: drawEventId ?? "", ...DEFAULT });
  const [storageError, setStorageError] = useState("");
  const [actionError, setActionError] = useState("");
  // Derivado, não armazenado: evita setState dentro do efeito e some sozinho
  // quando o sorteio carregado passa a ser o selecionado.
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const loading = Boolean(drawEventId) && loadedFor !== drawEventId;
  const migrated = useRef<string | null>(null);

  const validTeams = useMemo(
    () => teams.filter((team) => team.id && team.players.length + Number(Boolean(team.goalkeeper)) > 0),
    [teams]
  );

  /**
   * Carrega do banco e, só na primeira vez por sorteio, puxa o que tiver
   * sobrado no `localStorage` deste navegador. Migrar é o que impede um
   * torneio já em andamento de parecer que nunca começou.
   */
  useEffect(() => {
    if (!drawEventId) return;
    let active = true;

    (async () => {
      try {
        let state = await tournamentApi.getTournament(drawEventId);

        if (!state && migrated.current !== drawEventId) {
          migrated.current = drawEventId;
          const legacy = readLegacyTournament(drawEventId);
          if (legacy && legacy.format.teamIds.length >= MIN_TOURNAMENT_TEAMS) {
            state = await tournamentApi.saveTournament(drawEventId, legacy.format);
            for (const [fixtureId, matchId] of Object.entries(legacy.fixtureMatchIds)) {
              state = await tournamentApi.linkFixture(drawEventId, fixtureId, matchId);
            }
            clearLegacyTournament(drawEventId);
          }
        }

        if (!active) return;
        setTournament(state ?? { drawEventId, ...DEFAULT });
        setStorageError("");
      } catch (error) {
        console.error("Nao foi possivel carregar o torneio", error);
        if (active) setStorageError("Nao foi possivel carregar o torneio deste sorteio.");
      } finally {
        if (active) setLoadedFor(drawEventId);
      }
    })();

    return () => {
      active = false;
    };
  }, [drawEventId]);

  const persist = useCallback(
    async (next: State) => {
      setTournament(next);
      if (!drawEventId) return;
      try {
        await tournamentApi.saveTournament(drawEventId, {
          teamIds: next.teamIds,
          legs: next.legs,
          finalStage: next.finalStage,
          groupDurationMinutes: next.groupDurationMinutes,
          finalDurationMinutes: next.finalDurationMinutes,
          goalLimit: next.goalLimit,
        });
        setStorageError("");
      } catch (error) {
        console.error("Nao foi possivel salvar o torneio", error);
        setStorageError("Nao foi possivel salvar o torneio. A mudanca pode nao valer em outro aparelho.");
      }
    },
    [drawEventId]
  );

  const selectedTeams = useMemo(
    () =>
      tournament.teamIds
        .map((id) => validTeams.find((team) => team.id === id))
        .filter((team): team is Team => Boolean(team)),
    [tournament.teamIds, validTeams]
  );

  const fixtures = useMemo(
    () => buildTournamentFixtures(selectedTeams.map((team) => team.id || ""), tournamentApi.toFormat(tournament)),
    [selectedTeams, tournament]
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

  const classificationFixtures = fixtures.filter((fixture) => fixture.stage === "group");
  const allClassificationFinished =
    classificationFixtures.length > 0 &&
    classificationFixtures.every((fixture) => matchesByFixture[fixture.id]?.status === "finished");
  const activeTournamentMatch =
    currentMatch && Object.values(tournament.fixtureMatchIds).includes(currentMatch.id) ? currentMatch : null;
  const finalParticipants = standings.slice(0, 2);
  const hasStarted = Object.keys(tournament.fixtureMatchIds).length > 0;
  const runningTournamentFixture =
    activeTournamentMatch?.status === "running"
      ? fixtures.find((fixture) => matchesByFixture[fixture.id]?.id === activeTournamentMatch.id)
      : undefined;

  function toggleTeam(teamId: string) {
    if (hasStarted) return;
    const selected = tournament.teamIds.includes(teamId)
      ? tournament.teamIds.filter((id) => id !== teamId)
      : tournament.teamIds.length < MAX_TOURNAMENT_TEAMS
        ? [...tournament.teamIds, teamId]
        : tournament.teamIds;
    void persist({ ...tournament, teamIds: selected });
  }

  function updateRule(
    rule: "groupDurationMinutes" | "finalDurationMinutes" | "goalLimit" | "legs" | "finalStage",
    value: number | string
  ) {
    if (hasStarted) return;
    void persist({ ...tournament, [rule]: value } as State);
  }

  async function startFixture(fixture: TournamentFixture) {
    setActionError("");
    // Semifinal e final só existem depois da classificação, então os times
    // saem da tabela, não do chaveamento.
    const seeded = fixture.stage === "group";
    const homeTeamId = seeded ? fixture.homeTeamId : finalParticipants[0]?.team.id;
    const awayTeamId = seeded ? fixture.awayTeamId : finalParticipants[1]?.team.id;
    if (!homeTeamId || !awayTeamId || !drawEventId) return;

    try {
      const match = await onStartFixture(homeTeamId, awayTeamId, fixture.durationMinutes, tournament.goalLimit);
      if (!match) return;
      setTournament(await tournamentApi.linkFixture(drawEventId, fixture.id, match.id));
    } catch (error) {
      console.error("Nao foi possivel iniciar o jogo do torneio", error);
      setActionError("Nao foi possivel iniciar esta partida do torneio.");
    }
  }

  return {
    tournament,
    loading,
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

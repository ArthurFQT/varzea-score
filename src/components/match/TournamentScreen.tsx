import { ScrollText, Settings2, UsersRound } from "lucide-react";
import type { ComponentProps } from "react";
import { useTournamentState } from "../../hooks/useTournamentState";
import type { MatchRecord, Team } from "../../types/player";
import type { TournamentFixture } from "../../utils/tournament";
import { Alert } from "../ui/Alert";
import { Card } from "../ui/Card";
import { NumberField } from "../ui/NumberField";
import { SectionHeader } from "../ui/SectionHeader";
import { LiveMatchScreen } from "./LiveMatchScreen";
import { TournamentFixtureList } from "./TournamentFixtureList";
import { TournamentHeader } from "./TournamentHeader";
import { TournamentStandings } from "./TournamentStandings";
import { MAX_TOURNAMENT_TEAMS, MIN_TOURNAMENT_TEAMS } from "../../utils/tournament";

type LiveMatchActions = Omit<ComponentProps<typeof LiveMatchScreen>, "match">;

interface TournamentScreenProps {
  drawEventId: string | null;
  teams: Team[];
  matches: MatchRecord[];
  currentMatch: MatchRecord | null;
  liveMatchActions: LiveMatchActions;
  onStartFixture: (homeTeamId: string, awayTeamId: string, durationMinutes: number, goalLimit: number) => Promise<MatchRecord | null>;
  onOpenMatch: (match: MatchRecord) => void;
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
  const t = useTournamentState({ drawEventId, teams, matches, currentMatch, onStartFixture });

  return (
    <div className="anim-fade-up space-y-4">
      <TournamentHeader
        durationMinutes={t.tournament.groupDurationMinutes}
        finalDurationMinutes={t.tournament.finalDurationMinutes}
        teamCount={t.selectedTeams.length}
        legs={t.tournament.legs}
        finalStage={t.tournament.finalStage}
      />

      {!drawEventId && <Alert tone="warning">Salve os times do dia antes de configurar o torneio.</Alert>}
      {t.validTeams.length < MIN_TOURNAMENT_TEAMS && (
        <Alert tone="warning">
          O torneio precisa de pelo menos {MIN_TOURNAMENT_TEAMS} times com jogadores. No momento há {t.validTeams.length}.
        </Alert>
      )}
      {t.validTeams.length >= MIN_TOURNAMENT_TEAMS && t.selectedTeams.length < MIN_TOURNAMENT_TEAMS && (
        <Alert tone="warning">
          Escolha de {MIN_TOURNAMENT_TEAMS} a {MAX_TOURNAMENT_TEAMS} times abaixo para montar o chaveamento.
        </Alert>
      )}
      {t.storageError && <Alert tone="warning">{t.storageError}</Alert>}
      {t.actionError && <Alert tone="warning">{t.actionError}</Alert>}

      <Card className="anim-fade-up">
        <SectionHeader icon={Settings2} title="Configuracao das partidas" />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumberField
            label="Classificatorias (min)"
            value={t.tournament.groupDurationMinutes}
            min={1}
            max={120}
            disabled={t.hasStarted}
            onChange={(value) => t.updateRule("groupDurationMinutes", Math.min(120, Math.max(1, value || 1)))}
          />
          <NumberField
            label="Final (minutos totais)"
            value={t.tournament.finalDurationMinutes}
            min={1}
            max={120}
            disabled={t.hasStarted}
            onChange={(value) => t.updateRule("finalDurationMinutes", Math.min(120, Math.max(1, value || 1)))}
          />
          <NumberField
            label="Limite de gols"
            value={t.tournament.goalLimit}
            min={1}
            max={30}
            disabled={t.hasStarted}
            onChange={(value) => t.updateRule("goalLimit", Math.min(30, Math.max(1, value || 1)))}
          />
        </div>
        <p className="mt-2 text-xs text-[var(--ink-soft)]">
          A partida termina quando atingir o tempo ou o limite de gols. Padrao: 10 min, final de 20 min e 30 gols.
        </p>
        {t.hasStarted && <p className="mt-1 text-xs text-[var(--accent)]">As regras ficam bloqueadas depois de iniciar o torneio.</p>}
      </Card>

      <Card className="anim-fade-up">
        <SectionHeader
          icon={UsersRound}
          title="Times do torneio"
          action={<span className="text-xs text-[var(--ink-soft)]">{t.selectedTeams.length}/{MAX_TOURNAMENT_TEAMS} selecionados</span>}
        />
        <div className="mt-3 space-y-2">
          {t.validTeams.map((team) => {
            const selected = t.tournament.teamIds.includes(team.id || "");
            const slot = t.tournament.teamIds.indexOf(team.id || "");
            return (
              <label key={team.id} className="flex min-h-12 items-center gap-3 rounded-lg border border-[var(--border)] px-3 py-2">
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={!drawEventId || (t.hasStarted && !selected) || (t.tournament.teamIds.length >= MAX_TOURNAMENT_TEAMS && !selected)}
                  onChange={() => t.toggleTeam(team.id || "")}
                  className="h-5 w-5 accent-[var(--brand)]"
                />
                <span className="flex-1 text-sm">{team.name || "Time"}</span>
                {selected && <span className="text-xs font-semibold text-[var(--brand)]">Time {String.fromCharCode(65 + slot)}</span>}
              </label>
            );
          })}
        </div>
        {t.hasStarted && <p className="mt-2 text-xs text-[var(--ink-soft)]">A selecao fica bloqueada depois do inicio do torneio.</p>}
      </Card>

      {t.activeTournamentMatch?.status === "running" && t.runningTournamentFixture && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Partida em andamento · {t.runningTournamentFixture.label}</h3>
          <LiveMatchScreen match={t.activeTournamentMatch} {...liveMatchActions} isTournamentMatch />
        </section>
      )}

      {t.fixtures.length > 0 && (
        <>
          <TournamentStandings standings={t.standings} />
          <TournamentFixtureList
            fixtures={t.fixtures}
            selectedTeams={t.selectedTeams}
            standings={t.standings}
            matchesByFixture={t.matchesByFixture}
            allClassificationFinished={t.allClassificationFinished}
            hasUnfinishedMatch={Boolean(currentMatch && currentMatch.status !== "finished")}
            drawEventId={drawEventId}
            goalLimit={t.tournament.goalLimit}
            onStart={(fixture: TournamentFixture) => void t.startFixture(fixture)}
            onOpenMatch={onOpenMatch}
          />
        </>
      )}

      <Card className="anim-fade-up text-xs text-[var(--ink-soft)]">
        <SectionHeader icon={ScrollText} title="Regulamento e cronograma" />
        <p className="mt-3">Vitoria: 3 pontos · empate: 1 ponto para cada · derrota: 0 pontos. Cronometro corrido, sem pausa. A duracao da final e configuravel.</p>
        <p className="mt-2">00–60 min: classificatoria · 60–75 min: descanso e classificacao · 75–95 min: final · 95–120 min: premiacao e margem.</p>
      </Card>
    </div>
  );
}

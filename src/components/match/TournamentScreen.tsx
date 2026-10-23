import { UsersRound } from "lucide-react";
import type { ComponentProps } from "react";
import { useTournamentState } from "../../hooks/useTournamentState";
import type { MatchRecord, Team } from "../../types/player";
import type { TournamentFixture } from "../../utils/tournament";
import { Alert } from "../ui/Alert";
import { LiveMatchScreen } from "./LiveMatchScreen";
import { TournamentFixtureList } from "./TournamentFixtureList";
import { TournamentHeader } from "./TournamentHeader";
import { TournamentStandings } from "./TournamentStandings";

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
        durationMinutes={t.tournament.durationMinutes}
        finalDurationMinutes={t.tournament.finalDurationMinutes}
      />

      {!drawEventId && <Alert tone="warning">Salve os times do dia antes de configurar o torneio.</Alert>}
      {t.validTeams.length < 4 && (
        <Alert tone="warning">
          O torneio precisa de 4 times com exatamente 5 jogadores cada. No momento, {t.validTeams.length} time(s) atendem a regra.
        </Alert>
      )}
      {t.storageError && <Alert tone="warning">{t.storageError}</Alert>}
      {t.actionError && <Alert tone="warning">{t.actionError}</Alert>}

      <section className="app-card rounded-2xl p-4 sm:p-5">
        <h3 className="mb-3 text-sm font-semibold">Configuracao das partidas</h3>
        <div className="grid grid-cols-2 gap-3">
          <NumberSetting
            label="Classificatorias (min)"
            value={t.tournament.durationMinutes}
            min={1}
            max={120}
            disabled={t.hasStarted}
            onChange={(value) => t.updateRule("durationMinutes", value)}
          />
          <NumberSetting
            label="Final (minutos totais)"
            value={t.tournament.finalDurationMinutes}
            min={1}
            max={120}
            disabled={t.hasStarted}
            onChange={(value) => t.updateRule("finalDurationMinutes", value)}
          />
          <NumberSetting
            label="Limite de gols"
            value={t.tournament.goalLimit}
            min={1}
            max={30}
            disabled={t.hasStarted}
            onChange={(value) => t.updateRule("goalLimit", value)}
          />
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          A partida termina quando atingir o tempo ou o limite de gols. Padrao: 10 min, final de 20 min e 30 gols.
        </p>
        {t.hasStarted && <p className="mt-1 text-xs text-amber-300">As regras ficam bloqueadas depois de iniciar o torneio.</p>}
      </section>

      <section className="app-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><UsersRound size={16} /> Times do torneio</h3>
          <span className="text-xs text-zinc-500">{t.selectedTeams.length}/4 selecionados</span>
        </div>
        <div className="space-y-2">
          {t.validTeams.map((team) => {
            const selected = t.tournament.teamIds.includes(team.id || "");
            const slot = t.tournament.teamIds.indexOf(team.id || "");
            return (
              <label key={team.id} className="flex min-h-12 items-center gap-3 rounded-lg border border-zinc-800 px-3 py-2">
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={!drawEventId || (t.hasStarted && !selected) || (t.tournament.teamIds.length === 4 && !selected)}
                  onChange={() => t.toggleTeam(team.id || "")}
                  className="h-5 w-5 accent-emerald-500"
                />
                <span className="flex-1 text-sm">{team.name || "Time"}</span>
                {selected && <span className="text-xs font-semibold text-emerald-400">Time {String.fromCharCode(65 + slot)}</span>}
              </label>
            );
          })}
        </div>
        {t.hasStarted && <p className="mt-2 text-xs text-zinc-500">A selecao fica bloqueada depois do inicio do torneio.</p>}
      </section>

      {t.activeTournamentMatch?.status === "running" && t.runningTournamentFixture && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Partida em andamento · {t.runningTournamentFixture.label}</h3>
          <LiveMatchScreen match={t.activeTournamentMatch} {...liveMatchActions} isTournamentMatch />
        </section>
      )}

      {t.selectedTeams.length === 4 && (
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

      <section className="app-card rounded-2xl p-4 text-xs text-zinc-400 sm:p-5">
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

import { Play, Shuffle } from "lucide-react";
import type { Team } from "../../types/player";
import { Alert } from "../ui/Alert";
import { SelectField } from "../ui/SelectField";

interface MatchSetupScreenProps {
  drawEventId: string | null;
  teams: Team[];
  homeTeamId: string;
  awayTeamId: string;
  durationMinutes: number;
  goalLimit: number;
  allowPenalties: boolean;
  currentMatchStatus?: "scheduled" | "running" | "finished";
  isLoading?: boolean;
  onHomeTeamChange: (teamId: string) => void;
  onAwayTeamChange: (teamId: string) => void;
  onDurationMinutesChange: (value: number) => void;
  onGoalLimitChange: (value: number) => void;
  onAllowPenaltiesChange: (value: boolean) => void;
  onRandomStart: () => void;
  onStart: () => void;
}

export function MatchSetupScreen({
  drawEventId,
  teams,
  homeTeamId,
  awayTeamId,
  durationMinutes,
  goalLimit,
  allowPenalties,
  currentMatchStatus,
  isLoading = false,
  onHomeTeamChange,
  onAwayTeamChange,
  onDurationMinutesChange,
  onGoalLimitChange,
  onAllowPenaltiesChange,
  onRandomStart,
  onStart,
}: MatchSetupScreenProps) {
  const teamOptions = teams.map((team, index) => ({
    label: team.name || `Time ${index + 1}`,
    value: team.id || "",
  }));

  return (
    <div className="space-y-4">
      {!drawEventId && <Alert tone="warning">Sorteie e salve os times antes de iniciar uma partida.</Alert>}

      <div className="space-y-3">
        <SelectField label="Time 1" value={homeTeamId} options={teamOptions} onChange={onHomeTeamChange} />
        <SelectField label="Time 2" value={awayTeamId} options={teamOptions} onChange={onAwayTeamChange} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs text-zinc-500">
          Minutos
          <input
            type="number"
            min={1}
            max={120}
            value={durationMinutes}
            onChange={(e) => onDurationMinutesChange(Number(e.target.value) || 1)}
            className="mt-1 w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-3 text-base text-zinc-100"
          />
        </label>
        <label className="text-xs text-zinc-500">
          Gols
          <input
            type="number"
            min={1}
            max={30}
            value={goalLimit}
            onChange={(e) => onGoalLimitChange(Number(e.target.value) || 1)}
            className="mt-1 w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-3 text-base text-zinc-100"
          />
        </label>
      </div>

      <label className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-3 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={allowPenalties}
          onChange={(event) => onAllowPenaltiesChange(event.target.checked)}
          className="h-5 w-5 accent-emerald-500"
        />
        Decidir nos penaltis se empatar
      </label>

      <button onClick={onRandomStart} className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 px-4 py-3 rounded-lg text-sm font-semibold">
        <Shuffle size={16} /> Sortear quem comeca
      </button>

      <button disabled={!drawEventId || homeTeamId === awayTeamId || isLoading} onClick={onStart} className="w-full flex items-center justify-center gap-2 bg-emerald-500 disabled:opacity-40 text-zinc-950 font-semibold text-sm px-4 py-3 rounded-lg hover:bg-emerald-400">
        <Play size={16} /> {isLoading ? "Carregando partida..." : currentMatchStatus === "running" ? "Abrir partida em andamento" : currentMatchStatus === "finished" ? "Começar nova partida" : "Começar jogo"}
      </button>
    </div>
  );
}

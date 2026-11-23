import { Play, Shuffle } from "lucide-react";
import type { Team } from "../../types/player";
import { defaultTeamName } from "../../utils/teamColors";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Checkbox } from "../ui/Checkbox";
import { NumberField } from "../ui/NumberField";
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
    label: team.name || defaultTeamName(team.color, index),
    value: team.id || "",
  }));

  return (
    <div className="anim-fade-up space-y-4">
      {!drawEventId && <Alert tone="warning">Sorteie e salve os times antes de iniciar uma partida.</Alert>}

      <div className="space-y-3">
        <SelectField label="Time 1" value={homeTeamId} options={teamOptions} onChange={onHomeTeamChange} />
        <SelectField label="Time 2" value={awayTeamId} options={teamOptions} onChange={onAwayTeamChange} />
      </div>

      <div className="chalk-divider grid grid-cols-2 gap-3 pt-4">
        <NumberField label="Minutos" min={1} max={120} value={durationMinutes} onChange={(value) => onDurationMinutesChange(value || 1)} />
        <NumberField label="Gols" min={1} max={30} value={goalLimit} onChange={(value) => onGoalLimitChange(value || 1)} />
      </div>

      <Checkbox checked={allowPenalties} onChange={onAllowPenaltiesChange} label="Decidir nos penaltis se empatar" />

      <Button variant="secondary" fullWidth onClick={onRandomStart}>
        <Shuffle size={16} /> Sortear quem comeca
      </Button>

      <Button fullWidth disabled={!drawEventId || homeTeamId === awayTeamId || isLoading} onClick={onStart}>
        <Play size={16} /> {isLoading ? "Carregando partida..." : currentMatchStatus === "running" ? "Abrir partida em andamento" : currentMatchStatus === "finished" ? "Começar nova partida" : "Começar jogo"}
      </Button>
    </div>
  );
}

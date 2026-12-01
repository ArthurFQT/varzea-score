import { ChevronLeft, Copy, Play, Plus, Save, Sparkles, UserPlus } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Club } from "../../types/club";
import type { PlayerDatabase, RatedPlayer, Stars, Team, TeamColorKey } from "../../types/player";
import { normalize } from "../../utils/normalize";
import { TEAM_COLOR_KEYS, defaultTeamName } from "../../utils/teamColors";
import { StarPicker } from "../StarPicker";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Checkbox } from "../ui/Checkbox";
import { NumberField } from "../ui/NumberField";
import { SectionHeader } from "../ui/SectionHeader";
import { SelectField } from "../ui/SelectField";
import { TextField } from "../ui/TextField";
import { TeamCard } from "./TeamCard";

interface TeamsStepProps {
  playersPerTeam: number;
  onPlayersPerTeamChange: (value: number) => void;
  goalkeepers: RatedPlayer[];
  useGoalkeepers: boolean;
  onUseGoalkeepersChange: (value: boolean) => void;
  outfieldCount: number;
  teams: Team[] | null;
  playerDatabase: PlayerDatabase;
  drawEventId: string | null;
  goalkeeperLeftover: RatedPlayer[];
  copied: boolean;
  saveStatus: string;
  onGenerate: () => void;
  onCopy: () => void;
  onMovePlayer: (fromTeamIndex: number, playerId: string, toTeamIndex: number) => void;
  onTeamNameChange: (teamIndex: number, name: string) => void;
  onCaptainChange: (teamIndex: number, playerKey: string | null) => void;
  onTeamColorChange: (teamIndex: number, color: TeamColorKey) => void;
  clubs: Club[];
  onTeamClubChange: (teamIndex: number, clubId: string | null) => void;
  onAddPlayerToTeam: (teamIndex: number, name: string, stars: Stars) => void;
  onAddTeam: (name: string) => void;
  onSaveEdits: () => void;
  onGoToMatch: () => void;
  onBack: () => void;
}

export function TeamsStep({
  playersPerTeam,
  onPlayersPerTeamChange,
  goalkeepers,
  useGoalkeepers,
  onUseGoalkeepersChange,
  outfieldCount,
  teams,
  playerDatabase,
  drawEventId,
  goalkeeperLeftover,
  copied,
  saveStatus,
  onGenerate,
  onCopy,
  onMovePlayer,
  onTeamNameChange,
  onCaptainChange,
  onTeamColorChange,
  clubs,
  onTeamClubChange,
  onAddPlayerToTeam,
  onAddTeam,
  onSaveEdits,
  onGoToMatch,
  onBack,
}: TeamsStepProps) {
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerStars, setNewPlayerStars] = useState<Stars>(3);
  const [newPlayerTeamIndex, setNewPlayerTeamIndex] = useState(0);
  const [showNewTeamForm, setShowNewTeamForm] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const predictedTeams = Math.max(1, Math.round(outfieldCount / playersPerTeam));
  const teamOptions = (teams || []).map((team, index) => ({ index, name: team.name || defaultTeamName(team.color, index) }));
  const teamSelectOptions = teamOptions.map((option) => ({ label: option.name, value: option.index }));
  const nextTeamColor = TEAM_COLOR_KEYS[teamOptions.length % TEAM_COLOR_KEYS.length];
  const playerOptions = Object.entries(playerDatabase)
    .map(([key, player]) => ({ key, ...player }))
    .sort((a, b) => a.name.localeCompare(b.name));

  function handleAddPlayer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newPlayerName.trim();
    if (!name || !teams?.[newPlayerTeamIndex]) return;
    onAddPlayerToTeam(newPlayerTeamIndex, name, newPlayerStars);
    setNewPlayerName("");
  }

  function handleNewPlayerNameChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.value;
    setNewPlayerName(name);

    const knownPlayer = playerDatabase[normalize(name)];
    if (knownPlayer) setNewPlayerStars(knownPlayer.stars);
  }

  function handleAddTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onAddTeam(newTeamName.trim() || defaultTeamName(nextTeamColor, teamOptions.length));
    setNewTeamName("");
    setShowNewTeamForm(false);
    setNewPlayerTeamIndex(teamOptions.length);
  }

  return (
    <div className="anim-fade-up mt-4 space-y-5">
      <Card>
        <h2 className="mb-4 text-sm font-semibold">Configurar sorteio</h2>
        <div className="flex flex-wrap items-end gap-4">
          <NumberField
            label="Jogadores por time"
            value={playersPerTeam}
            onChange={onPlayersPerTeamChange}
            min={2}
            max={11}
            className="w-28"
          />
          {goalkeepers.length > 0 && (
            <Checkbox
              checked={useGoalkeepers}
              onChange={onUseGoalkeepersChange}
              label={`Distribuir goleiros (${goalkeepers.length})`}
              bare
            />
          )}
          <div className="pb-2 text-xs text-[var(--ink-soft)]">
            {outfieldCount} jogadores de linha · {predictedTeams} times previstos
          </div>
        </div>
        <div className="chalk-divider mt-4 space-y-3 pt-4">
          <Button onClick={onGenerate} fullWidth>
            <Sparkles size={16} />
            {teams ? "Sortear de novo e salvar" : "Sortear times equilibrados"}
          </Button>
          {saveStatus && <Alert>{saveStatus}</Alert>}
        </div>
      </Card>

      {teams && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Times sorteados</h2>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setShowNewTeamForm((value) => !value)}>
                <Plus size={14} /> Time
              </Button>
              <Button variant="secondary" size="sm" onClick={onSaveEdits}>
                <Save size={14} /> Salvar
              </Button>
            </div>
          </div>

          {showNewTeamForm && (
            <Card as="form" className="anim-sheet-in space-y-3" onSubmit={handleAddTeam}>
              <TextField
                label="Nome do novo time"
                value={newTeamName}
                onChange={(event) => setNewTeamName(event.target.value)}
                placeholder={defaultTeamName(nextTeamColor, teamOptions.length)}
              />
              <Button type="submit" fullWidth>
                <Plus size={16} />
                Criar time
              </Button>
            </Card>
          )}

          <Card as="form" className="space-y-3" onSubmit={handleAddPlayer}>
            <SectionHeader icon={UserPlus} title="Adicionar jogador" />
            <div className="chalk-divider space-y-3 pt-3">
              <TextField
                value={newPlayerName}
                onChange={handleNewPlayerNameChange}
                list="known-players"
                placeholder="Nome do jogador"
              />
              <datalist id="known-players">
                {playerOptions.map((player) => (
                  <option key={player.key} value={player.name} />
                ))}
              </datalist>
              <div className="grid grid-cols-1 gap-3">
                <SelectField label="Time" value={newPlayerTeamIndex} options={teamSelectOptions} onChange={(value) => setNewPlayerTeamIndex(Number(value))} />
                <div>
                  <span className="mb-1 block text-xs text-[var(--ink-soft)]">Estrelas</span>
                  <StarPicker value={newPlayerStars} onChange={setNewPlayerStars} />
                </div>
              </div>
              <Button type="submit" fullWidth>
                <UserPlus size={16} />
                Adicionar e salvar
              </Button>
            </div>
          </Card>

          <div className="anim-stagger grid gap-3 sm:grid-cols-2">
            {teams.map((team, i) => (
              <TeamCard
                key={team.id || i}
                team={team}
                index={i}
                showGoalkeeper={useGoalkeepers}
                teamOptions={teamOptions}
                onMovePlayer={onMovePlayer}
                onNameChange={onTeamNameChange}
                onCaptainChange={onCaptainChange}
                onColorChange={onTeamColorChange}
                clubs={clubs}
                onClubChange={onTeamClubChange}
              />
            ))}
          </div>

          {goalkeeperLeftover.length > 0 && (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink-soft)]">
              Goleiro(s) sem time fixo: {goalkeeperLeftover.map((g) => g.name).join(", ")}
            </div>
          )}

          <Button variant="secondary" fullWidth onClick={onCopy}>
            <Copy size={16} />
            {copied ? "Copiado! Cole no WhatsApp" : "Copiar lista dos times"}
          </Button>

          <Button fullWidth disabled={!drawEventId || teams.length < 2} onClick={onGoToMatch}>
            <Play size={16} />
            Ir para o jogo
          </Button>
        </div>
      )}

      <Button variant="ghost" onClick={onBack}>
        <ChevronLeft size={16} /> voltar
      </Button>
    </div>
  );
}

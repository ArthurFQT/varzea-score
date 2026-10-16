import { ChevronLeft, Copy, Play, Plus, Save, Sparkles, UserPlus } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type { PlayerDatabase, RatedPlayer, Stars, Team } from "../../types/player";
import { normalize } from "../../utils/normalize";
import { StarPicker } from "../StarPicker";
import { Alert } from "../ui/Alert";
import { SelectField } from "../ui/SelectField";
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
  const teamOptions = (teams || []).map((team, index) => ({ index, name: team.name || `Time ${index + 1}` }));
  const teamSelectOptions = teamOptions.map((option) => ({ label: option.name, value: option.index }));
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
    onAddTeam(newTeamName.trim() || `Time ${teamOptions.length + 1}`);
    setNewTeamName("");
    setShowNewTeamForm(false);
    setNewPlayerTeamIndex(teamOptions.length);
  }

  return (
    <div className="mt-4 space-y-5">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <h2 className="font-semibold text-sm mb-4">Configurar sorteio</h2>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs text-zinc-500 mb-1.5">Jogadores por time</label>
            <input
              type="number"
              min={2}
              max={11}
              value={playersPerTeam}
              onChange={(e) => onPlayersPerTeamChange(Number(e.target.value) || 1)}
              className="w-24 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          {goalkeepers.length > 0 && (
            <label className="flex items-center gap-2 text-sm text-zinc-300 pb-2 cursor-pointer">
              <input type="checkbox" checked={useGoalkeepers} onChange={(e) => onUseGoalkeepersChange(e.target.checked)} className="accent-emerald-500 h-4 w-4" />
              Distribuir goleiros ({goalkeepers.length})
            </label>
          )}
          <div className="text-xs text-zinc-500 pb-2">
            {outfieldCount} jogadores de linha - {predictedTeams} times previstos
          </div>
        </div>
        <button onClick={onGenerate} className="mt-4 w-full flex items-center justify-center gap-2 bg-emerald-500 text-zinc-950 font-semibold text-sm px-4 py-3 rounded-lg hover:bg-emerald-400 transition-colors">
          <Sparkles size={16} />
          {teams ? "Sortear de novo e salvar" : "Sortear times equilibrados"}
        </button>
        {saveStatus && <Alert className="mt-3">{saveStatus}</Alert>}
      </div>

      {teams && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-sm">Times sorteados</h2>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowNewTeamForm((value) => !value)} className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800">
                <Plus size={14} /> Time
              </button>
              <button onClick={onSaveEdits} className="flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800">
                <Save size={14} /> Salvar
              </button>
            </div>
          </div>

          {showNewTeamForm && (
            <form onSubmit={handleAddTeam} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 space-y-3">
              <label className="text-xs text-zinc-500">
                Nome do novo time
                <input
                  value={newTeamName}
                  onChange={(event) => setNewTeamName(event.target.value)}
                  placeholder={`Time ${teamOptions.length + 1}`}
                  className="mt-1 w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-3 text-base text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </label>
              <button className="w-full flex items-center justify-center gap-2 bg-emerald-500 text-zinc-950 font-semibold text-sm px-4 py-3 rounded-lg hover:bg-emerald-400 transition-colors">
                <Plus size={16} />
                Criar time
              </button>
            </form>
          )}

          <form onSubmit={handleAddPlayer} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <UserPlus size={15} className="text-emerald-400" />
              Adicionar jogador
            </h3>
            <input
              value={newPlayerName}
              onChange={handleNewPlayerNameChange}
              list="known-players"
              placeholder="Nome do jogador"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <datalist id="known-players">
              {playerOptions.map((player) => (
                <option key={player.key} value={player.name} />
              ))}
            </datalist>
            <div className="grid grid-cols-1 gap-3">
              <SelectField label="Time" value={newPlayerTeamIndex} options={teamSelectOptions} onChange={(value) => setNewPlayerTeamIndex(Number(value))} />
              <div>
                <span className="block text-xs text-zinc-500 mb-1">Estrelas</span>
                <StarPicker value={newPlayerStars} onChange={setNewPlayerStars} />
              </div>
            </div>
            <button className="w-full flex items-center justify-center gap-2 bg-emerald-500 text-zinc-950 font-semibold text-sm px-4 py-3 rounded-lg hover:bg-emerald-400 transition-colors">
              <UserPlus size={16} />
              Adicionar e salvar
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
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
              />
            ))}
          </div>

          {goalkeeperLeftover.length > 0 && (
            <div className="text-xs text-zinc-500 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2">
              Goleiro(s) sem time fixo: {goalkeeperLeftover.map((g) => g.name).join(", ")}
            </div>
          )}

          <button onClick={onCopy} className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold text-sm px-4 py-3 rounded-lg transition-colors">
            <Copy size={16} />
            {copied ? "Copiado! Cole no WhatsApp" : "Copiar lista dos times"}
          </button>

          <button disabled={!drawEventId || teams.length < 2} onClick={onGoToMatch} className="w-full flex items-center justify-center gap-2 bg-emerald-500 disabled:opacity-40 text-zinc-950 font-semibold text-sm px-4 py-3 rounded-lg hover:bg-emerald-400 transition-colors">
            <Play size={16} />
            Ir para o jogo
          </button>
        </div>
      )}

      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200 px-4 py-2.5">
        <ChevronLeft size={16} /> voltar
      </button>
    </div>
  );
}

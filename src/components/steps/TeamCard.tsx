import { Captions, Shield, Shirt } from "lucide-react";
import type { Team, TeamColorKey } from "../../types/player";
import { starString } from "../../utils/shareText";
import { TEAM_COLOR_KEYS, teamColorFor } from "../../utils/teamColors";
import { SelectField } from "../ui/SelectField";

interface TeamCardProps {
  team: Team;
  index: number;
  showGoalkeeper: boolean;
  teamOptions?: { index: number; name: string }[];
  onMovePlayer?: (fromTeamIndex: number, playerId: string, toTeamIndex: number) => void;
  onNameChange: (teamIndex: number, name: string) => void;
  onCaptainChange: (teamIndex: number, playerKey: string | null) => void;
  onColorChange: (teamIndex: number, color: TeamColorKey) => void;
}

export function TeamCard({ team, index, showGoalkeeper, teamOptions = [], onMovePlayer, onNameChange, onCaptainChange, onColorChange }: TeamCardProps) {
  const color = teamColorFor(team.color, index);
  const teamName = team.name || `Time ${color.label}`;
  const moveOptions = teamOptions.map((option) => ({ label: option.name, value: option.index }));
  const roster = [...team.players, ...(team.goalkeeper ? [team.goalkeeper] : [])];
  const captainOptions = roster.map((player) => ({ label: player.name, value: player.key }));

  return (
    <div
      className={`anim-fade-up rounded-2xl border border-zinc-800 bg-zinc-900 p-4 ring-2 transition-transform duration-200 sm:hover:-translate-y-0.5 ${color.ring} ${color.glow}`}
    >
      <div className="flex items-center justify-between mb-2 gap-2">
        <label className="min-w-0 flex-1">
          <span className={`mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${color.text}`}>
            <Shirt size={12} className={`shrink-0 rounded-full p-[1px] ${color.chipBg} ${color.chipRing}`} />
            {color.label} · Nome do time
          </span>
          <input
            aria-label={`Nome do time ${color.label}`}
            value={team.name ?? ""}
            onChange={(event) => onNameChange(index, event.target.value)}
            placeholder={`Time ${color.label}`}
            maxLength={80}
            className="w-full rounded-lg border border-zinc-700/70 bg-zinc-950/80 px-2.5 py-2 text-sm font-bold text-zinc-100 placeholder:font-normal placeholder:text-zinc-500"
          />
        </label>
        <span className="text-xs text-zinc-500">{team.totalStars} estrelas</span>
      </div>

      <div className="mb-3 flex items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Camisa</span>
        <div className="flex items-center gap-1.5">
          {TEAM_COLOR_KEYS.map((key) => {
            const swatch = teamColorFor(key);
            const isSelected = color.key === key;
            return (
              <button
                key={key}
                type="button"
                aria-label={`Camisa ${swatch.label}`}
                aria-pressed={isSelected}
                title={swatch.label}
                onClick={() => onColorChange(index, key)}
                className={`grid size-7 place-items-center rounded-full ${swatch.chipBg} ${swatch.chipRing} transition-transform ${
                  isSelected ? "scale-110 ring-2 ring-offset-2 ring-offset-zinc-900 ring-emerald-400" : "opacity-70 hover:opacity-100"
                }`}
              >
                <Shirt size={14} className={swatch.chipText} />
              </button>
            );
          })}
        </div>
      </div>

      <label className="mb-3 block">
        <span className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
          <Captions size={13} /> Capitão
        </span>
        <select
          aria-label={`Capitão do ${teamName}`}
          value={team.captainPlayerKey || ""}
          onChange={(event) => onCaptainChange(index, event.target.value || null)}
          className="w-full rounded-lg border border-zinc-700/70 bg-zinc-950/80 px-2.5 py-2 text-sm text-zinc-200"
        >
          <option value="">Escolher capitão</option>
          {captainOptions.map((player) => <option key={player.value} value={player.value}>{player.label}</option>)}
        </select>
      </label>

      {team.players.length === 0 ? (
        <p className="text-sm text-zinc-500">Sem jogadores ainda.</p>
      ) : (
        <ul className="space-y-1">
          {team.players.map((player, idx) => (
            <li key={player.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="min-w-24 flex-1 truncate">
                {idx + 1}. {player.name}{team.captainPlayerKey === player.key ? " · Capitão" : ""}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-zinc-600">{starString(player.stars ?? 1)}</span>
                {onMovePlayer && teamOptions.length > 1 && (
                  <SelectField
                    value={index}
                    options={moveOptions}
                    onChange={(value) => onMovePlayer(index, player.id, Number(value))}
                    className="max-w-28"
                    selectClassName="rounded-md px-2 py-1.5 pr-7 text-xs"
                    ariaLabel={`Mover ${player.name}`}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {showGoalkeeper && team.goalkeeper && (
        <div className="mt-2 flex items-center gap-1.5 border-t border-zinc-800 pt-2 text-sm text-sky-400">
          <Shield size={13} /> {team.goalkeeper.name}{team.captainPlayerKey === team.goalkeeper.key ? " · Capitão" : ""}
        </div>
      )}
    </div>
  );
}

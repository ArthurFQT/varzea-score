import { Captions, Shield } from "lucide-react";
import type { Team } from "../../types/player";
import { starString } from "../../utils/shareText";
import { SelectField } from "../ui/SelectField";

const TEAM_COLORS = [
  { ring: "ring-emerald-700", text: "text-emerald-400", dot: "Verde" },
  { ring: "ring-sky-700", text: "text-sky-400", dot: "Azul" },
  { ring: "ring-amber-700", text: "text-amber-400", dot: "Amarelo" },
  { ring: "ring-rose-700", text: "text-rose-400", dot: "Vermelho" },
  { ring: "ring-violet-700", text: "text-violet-400", dot: "Roxo" },
  { ring: "ring-orange-700", text: "text-orange-400", dot: "Laranja" },
];

interface TeamCardProps {
  team: Team;
  index: number;
  showGoalkeeper: boolean;
  teamOptions?: { index: number; name: string }[];
  onMovePlayer?: (fromTeamIndex: number, playerId: string, toTeamIndex: number) => void;
  onNameChange: (teamIndex: number, name: string) => void;
  onCaptainChange: (teamIndex: number, playerKey: string | null) => void;
}

export function TeamCard({ team, index, showGoalkeeper, teamOptions = [], onMovePlayer, onNameChange, onCaptainChange }: TeamCardProps) {
  const color = TEAM_COLORS[index % TEAM_COLORS.length];
  const teamName = team.name || `Time ${index + 1}`;
  const moveOptions = teamOptions.map((option) => ({ label: option.name, value: option.index }));
  const roster = [...team.players, ...(team.goalkeeper ? [team.goalkeeper] : [])];
  const captainOptions = roster.map((player) => ({ label: player.name, value: player.key }));

  return (
    <div
      className={`anim-fade-up rounded-2xl border border-zinc-800 bg-zinc-900 p-4 ring-1 transition-transform duration-200 sm:hover:-translate-y-0.5 ${color.ring}`}
    >
      <div className="flex items-center justify-between mb-2">
        <label className="min-w-0 flex-1">
          <span className={`mb-1 block text-[10px] font-bold uppercase tracking-wider ${color.text}`}>{color.dot} · Nome do time</span>
          <input
            aria-label={`Nome do ${color.dot}`}
            value={teamName}
            onChange={(event) => onNameChange(index, event.target.value)}
            maxLength={80}
            className="w-full rounded-lg border border-zinc-700/70 bg-zinc-950/80 px-2.5 py-2 text-sm font-bold text-zinc-100"
          />
        </label>
        <span className="text-xs text-zinc-500">{team.totalStars} estrelas</span>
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

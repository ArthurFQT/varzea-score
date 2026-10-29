import { Captions, Shield } from "lucide-react";
import type { Team } from "../../types/player";
import { starString } from "../../utils/shareText";
import { teamBandBackground, teamBandBorder, teamColorForIndex } from "../../utils/teamColors";
import { SelectField } from "../ui/SelectField";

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
  const color = teamColorForIndex(index);
  const teamName = team.name || `Time ${index + 1}`;
  const moveOptions = teamOptions.map((option) => ({ label: option.name, value: option.index }));
  const roster = [...team.players, ...(team.goalkeeper ? [team.goalkeeper] : [])];
  const captainOptions = roster.map((player) => ({ label: player.name, value: player.key }));

  return (
    <div className="anim-fade-up overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-transform duration-200 sm:hover:-translate-y-0.5">
      <div
        className="flex items-center justify-between gap-3 border-b px-4 py-3"
        style={{ background: teamBandBackground(color.cssVar), borderColor: teamBandBorder(color.cssVar) }}
      >
        <label className="min-w-0 flex-1">
          <span className={`mb-1 block text-[10px] font-bold uppercase tracking-wider ${color.text}`}>{color.dot} · Nome do time</span>
          <input
            aria-label={`Nome do ${color.dot}`}
            value={teamName}
            onChange={(event) => onNameChange(index, event.target.value)}
            maxLength={80}
            className="w-full bg-transparent font-[var(--font-display)] text-lg font-bold uppercase tracking-tight text-[var(--ink)] focus:outline-none"
          />
        </label>
        <span className="shrink-0 font-[var(--font-mono)] text-xs text-[var(--ink-soft)]">{team.totalStars}★</span>
      </div>

      <div className="p-4">
        <label className="mb-3 block">
          <span className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
            <Captions size={13} /> Capitão
          </span>
          <select
            aria-label={`Capitão do ${teamName}`}
            value={team.captainPlayerKey || ""}
            onChange={(event) => onCaptainChange(index, event.target.value || null)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)]/80 px-2.5 py-2 text-sm text-[var(--ink)]"
          >
            <option value="">Escolher capitão</option>
            {captainOptions.map((player) => <option key={player.value} value={player.value}>{player.label}</option>)}
          </select>
        </label>

        {team.players.length === 0 ? (
          <p className="text-sm text-[var(--ink-soft)]">Sem jogadores ainda.</p>
        ) : (
          <ul className="chalk-divider space-y-1 pt-2">
            {team.players.map((player, idx) => (
              <li key={player.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="min-w-24 flex-1 truncate">
                  <span className="mr-1.5 font-[var(--font-mono)] text-xs text-[var(--ink-soft)]">{String(idx + 1).padStart(2, "0")}</span>
                  {player.name}{team.captainPlayerKey === player.key ? " · Capitão" : ""}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-[var(--ink-soft)]/70">{starString(player.stars ?? 1)}</span>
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
          <div className="chalk-divider mt-2 flex items-center gap-1.5 pt-2 text-sm text-[var(--info)]">
            <Shield size={13} /> {team.goalkeeper.name}{team.captainPlayerKey === team.goalkeeper.key ? " · Capitão" : ""}
          </div>
        )}
      </div>
    </div>
  );
}

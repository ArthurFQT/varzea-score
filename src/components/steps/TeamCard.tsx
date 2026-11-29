import { Captions, Shield, Shirt } from "lucide-react";
import type { Club } from "../../types/club";
import type { Team, TeamColorKey } from "../../types/player";
import { ClubCrest } from "../clubs/ClubCrest";
import { starString } from "../../utils/shareText";
import { TEAM_COLOR_KEYS, teamBandBackground, teamBandBorder, teamColorFor } from "../../utils/teamColors";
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
  /** Clubes disponíveis; vazio esconde o seletor, que é o caso da pelada comum. */
  clubs?: Club[];
  onClubChange?: (teamIndex: number, clubId: string | null) => void;
}

export function TeamCard({ team, index, showGoalkeeper, teamOptions = [], onMovePlayer, onNameChange, onCaptainChange, onColorChange, clubs = [], onClubChange }: TeamCardProps) {
  const color = teamColorFor(team.color, index);
  const teamName = team.name || `Time ${color.label}`;
  const moveOptions = teamOptions.map((option) => ({ label: option.name, value: option.index }));
  const roster = [...team.players, ...(team.goalkeeper ? [team.goalkeeper] : [])];
  const captainOptions = roster.map((player) => ({ label: player.name, value: player.key }));
  const club = clubs.find((candidate) => candidate.id === team.clubId) ?? null;

  return (
    <div className="anim-fade-up overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-transform duration-200 sm:hover:-translate-y-0.5">
      <div
        className="flex items-center justify-between gap-3 border-b px-4 py-3"
        style={{ background: teamBandBackground(color.hex), borderColor: teamBandBorder(color.hex) }}
      >
        {clubs.length > 0 && <ClubCrest club={club} size={34} />}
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
            className="w-full bg-transparent font-[var(--font-display)] text-lg font-bold uppercase tracking-tight text-[var(--ink)] focus:outline-none"
          />
        </label>
        <span className="shrink-0 font-[var(--font-mono)] text-xs text-[var(--ink-soft)]">{team.totalStars}★</span>
      </div>

      <div className="p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-soft)]">Camisa</span>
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
                    isSelected ? "scale-110 ring-2 ring-offset-2 ring-offset-[var(--surface)] ring-[var(--accent)]" : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <Shirt size={14} className={swatch.chipText} />
                </button>
              );
            })}
          </div>
        </div>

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

        {clubs.length > 0 && onClubChange && (
          <label className="mb-3 block">
            <span className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-soft)]">
              <Shield size={13} /> Clube
            </span>
            <select
              aria-label={`Clube do ${teamName}`}
              value={team.clubId ?? ""}
              onChange={(event) => onClubChange(index, event.target.value || null)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)]/80 px-2.5 py-2 text-sm text-[var(--ink)]"
            >
              <option value="">Sem clube</option>
              {clubs.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.name}
                </option>
              ))}
            </select>
          </label>
        )}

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

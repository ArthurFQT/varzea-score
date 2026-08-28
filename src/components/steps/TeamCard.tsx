import { Shield } from "lucide-react";
import type { Team } from "../../types/player";
import { starString } from "../../utils/shareText";

const TEAM_COLORS = [
  { ring: "ring-emerald-700", text: "text-emerald-400", dot: "🟢" },
  { ring: "ring-sky-700", text: "text-sky-400", dot: "🔵" },
  { ring: "ring-amber-700", text: "text-amber-400", dot: "🟡" },
  { ring: "ring-rose-700", text: "text-rose-400", dot: "🔴" },
  { ring: "ring-violet-700", text: "text-violet-400", dot: "🟣" },
  { ring: "ring-orange-700", text: "text-orange-400", dot: "🟠" },
];

interface TeamCardProps {
  team: Team;
  index: number;
  showGoalkeeper: boolean;
}

export function TeamCard({ team, index, showGoalkeeper }: TeamCardProps) {
  const color = TEAM_COLORS[index % TEAM_COLORS.length];

  return (
    <div className={`rounded-2xl border border-zinc-800 bg-zinc-900 p-4 ring-1 ${color.ring}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className={`font-bold text-sm flex items-center gap-1.5 ${color.text}`}>
          {color.dot} Time {index + 1}
        </h3>
        <span className="text-xs text-zinc-500">{team.totalStars}⭐ total</span>
      </div>
      <ul className="space-y-1">
        {team.players.map((player, idx) => (
          <li key={player.id} className="text-sm flex items-center justify-between">
            <span>
              {idx + 1}. {player.name}
            </span>
            <span className="text-xs text-zinc-600">{starString(player.stars ?? 1)}</span>
          </li>
        ))}
      </ul>
      {showGoalkeeper && team.goalkeeper && (
        <div className="mt-2 pt-2 border-t border-zinc-800 text-sm flex items-center gap-1.5 text-sky-400">
          <Shield size={13} /> {team.goalkeeper.name}
        </div>
      )}
    </div>
  );
}

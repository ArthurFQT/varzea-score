import { ChevronLeft, Copy, Sparkles } from "lucide-react";
import type { RatedPlayer, Team } from "../../types/player";
import { TeamCard } from "./TeamCard";

interface TeamsStepProps {
  playersPerTeam: number;
  onPlayersPerTeamChange: (value: number) => void;
  goalkeepers: RatedPlayer[];
  useGoalkeepers: boolean;
  onUseGoalkeepersChange: (value: boolean) => void;
  outfieldCount: number;
  teams: Team[] | null;
  goalkeeperLeftover: RatedPlayer[];
  copied: boolean;
  onGenerate: () => void;
  onCopy: () => void;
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
  goalkeeperLeftover,
  copied,
  onGenerate,
  onCopy,
  onBack,
}: TeamsStepProps) {
  const predictedTeams = Math.max(1, Math.round(outfieldCount / playersPerTeam));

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
              <input
                type="checkbox"
                checked={useGoalkeepers}
                onChange={(e) => onUseGoalkeepersChange(e.target.checked)}
                className="accent-emerald-500 h-4 w-4"
              />
              Distribuir goleiros ({goalkeepers.length})
            </label>
          )}
          <div className="text-xs text-zinc-500 pb-2">
            {outfieldCount} jogadores de linha · {predictedTeams} times previstos
          </div>
        </div>
        <button
          onClick={onGenerate}
          className="mt-4 w-full flex items-center justify-center gap-2 bg-emerald-500 text-zinc-950 font-semibold text-sm px-4 py-3 rounded-lg hover:bg-emerald-400 transition-colors"
        >
          <Sparkles size={16} />
          {teams ? "Sortear de novo" : "Sortear times equilibrados"}
        </button>
      </div>

      {teams && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {teams.map((team, i) => (
              <TeamCard key={i} team={team} index={i} showGoalkeeper={useGoalkeepers} />
            ))}
          </div>

          {goalkeeperLeftover.length > 0 && (
            <div className="text-xs text-zinc-500 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2">
              Goleiro(s) sem time fixo: {goalkeeperLeftover.map((g) => g.name).join(", ")}
            </div>
          )}

          <button
            onClick={onCopy}
            className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold text-sm px-4 py-3 rounded-lg transition-colors"
          >
            <Copy size={16} />
            {copied ? "Copiado! Cole no WhatsApp" : "Copiar lista dos times"}
          </button>
        </div>
      )}

      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200 px-4 py-2.5">
        <ChevronLeft size={16} /> voltar
      </button>
    </div>
  );
}

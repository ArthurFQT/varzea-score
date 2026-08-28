import { ChevronLeft, ChevronRight, Plus, Shield, Users } from "lucide-react";
import type { ParsedEntry } from "../../types/player";
import { EntryRow } from "./EntryRow";

interface ReviewStepProps {
  players: ParsedEntry[];
  goalkeepers: ParsedEntry[];
  onPlayersChange: (players: ParsedEntry[]) => void;
  onGoalkeepersChange: (goalkeepers: ParsedEntry[]) => void;
  onAddPlayer: () => void;
  onAddGoalkeeper: () => void;
  onBack: () => void;
  onNext: () => void;
}

function toggleInclude(list: ParsedEntry[], id: string): ParsedEntry[] {
  return list.map((p) => (p.id === id ? { ...p, include: !p.include } : p));
}

function renameEntry(list: ParsedEntry[], id: string, name: string): ParsedEntry[] {
  return list.map((p) => (p.id === id ? { ...p, name } : p));
}

function removeEntry(list: ParsedEntry[], id: string): ParsedEntry[] {
  return list.filter((p) => p.id !== id);
}

export function ReviewStep({
  players,
  goalkeepers,
  onPlayersChange,
  onGoalkeepersChange,
  onAddPlayer,
  onAddGoalkeeper,
  onBack,
  onNext,
}: ReviewStepProps) {
  const includedCount = players.filter((p) => p.include).length;

  return (
    <div className="mt-4 space-y-5">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-sm flex items-center gap-2">
            <Users size={15} className="text-emerald-400" />
            Jogadores de linha ({includedCount} incluídos)
          </h2>
          <button onClick={onAddPlayer} className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300">
            <Plus size={14} /> adicionar
          </button>
        </div>
        <p className="text-xs text-zinc-500 mb-3">
          Desmarque quem não pagou ou não deve entrar no sorteio. Edite o nome se o texto veio bagunçado.
        </p>
        <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
          {players.map((entry) => (
            <EntryRow
              key={entry.id}
              entry={entry}
              accentClass="bg-emerald-500"
              onToggleInclude={(id) => onPlayersChange(toggleInclude(players, id))}
              onRename={(id, name) => onPlayersChange(renameEntry(players, id, name))}
              onRemove={(id) => onPlayersChange(removeEntry(players, id))}
            />
          ))}
        </div>
      </div>

      {goalkeepers.length > 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <Shield size={15} className="text-sky-400" />
              Goleiros ({goalkeepers.filter((g) => g.include).length} incluídos)
            </h2>
            <button onClick={onAddGoalkeeper} className="flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300">
              <Plus size={14} /> adicionar
            </button>
          </div>
          <div className="space-y-1.5">
            {goalkeepers.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                accentClass="bg-sky-500"
                onToggleInclude={(id) => onGoalkeepersChange(toggleInclude(goalkeepers, id))}
                onRename={(id, name) => onGoalkeepersChange(renameEntry(goalkeepers, id, name))}
                onRemove={(id) => onGoalkeepersChange(removeEntry(goalkeepers, id))}
              />
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200 px-4 py-2.5">
          <ChevronLeft size={16} /> voltar
        </button>
        <button
          onClick={onNext}
          disabled={includedCount === 0}
          className="flex items-center gap-1.5 bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 font-semibold text-sm px-4 py-2.5 rounded-lg hover:bg-emerald-400 transition-colors"
        >
          Continuar <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

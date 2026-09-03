import { Play } from "lucide-react";
import type { Team } from "../../types/player";

export interface SuggestedMatch {
  homeTeam: Team;
  awayTeam: Team;
  reason: string;
}

interface NextMatchSuggestionProps {
  suggestion: SuggestedMatch | null;
  onStart: (suggestion: SuggestedMatch) => void;
}

export function NextMatchSuggestion({ suggestion, onStart }: NextMatchSuggestionProps) {
  if (!suggestion) return null;

  return (
    <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-emerald-200">Proximo jogo sugerido</h3>
        <p className="mt-1 text-xs text-emerald-100/70">{suggestion.reason}</p>
      </div>
      <div className="rounded-lg border border-emerald-500/30 bg-zinc-950 px-3 py-3 text-center text-sm font-semibold text-zinc-100">
        {suggestion.homeTeam.name} x {suggestion.awayTeam.name}
      </div>
      <button onClick={() => onStart(suggestion)} className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-bold text-zinc-950 hover:bg-emerald-400">
        <Play size={16} />
        Comecar esse jogo
      </button>
    </div>
  );
}

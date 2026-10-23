import { Play } from "lucide-react";
import type { Team } from "../../types/player";
import { Button } from "../ui/Button";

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
    <div className="anim-fade-up space-y-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
      <div>
        <h3 className="text-sm font-semibold text-emerald-200">Proximo jogo sugerido</h3>
        <p className="mt-1 text-xs text-emerald-100/70">{suggestion.reason}</p>
      </div>
      <div className="rounded-lg border border-emerald-500/30 bg-zinc-950 px-3 py-3 text-center text-sm font-semibold text-zinc-100">
        {suggestion.homeTeam.name} x {suggestion.awayTeam.name}
      </div>
      <Button fullWidth onClick={() => onStart(suggestion)}>
        <Play size={16} />
        Comecar esse jogo
      </Button>
    </div>
  );
}

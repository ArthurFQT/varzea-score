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
    <div className="anim-fade-up space-y-3 rounded-xl border border-[var(--brand)]/40 bg-[var(--brand)]/10 p-4">
      <div>
        <h3 className="text-sm font-semibold text-[var(--brand)]">Proximo jogo sugerido</h3>
        <p className="mt-1 text-xs text-[var(--ink-soft)]">{suggestion.reason}</p>
      </div>
      <div className="rounded-lg border border-[var(--brand)]/30 bg-[var(--bg)] px-3 py-3 text-center text-sm font-semibold text-[var(--ink)]">
        {suggestion.homeTeam.name} x {suggestion.awayTeam.name}
      </div>
      <Button fullWidth onClick={() => onStart(suggestion)}>
        <Play size={16} />
        Comecar esse jogo
      </Button>
    </div>
  );
}

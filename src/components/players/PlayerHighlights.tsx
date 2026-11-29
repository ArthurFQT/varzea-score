import { CalendarCheck, Target, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PlayerAggregate } from "../../types/player";
import { pickHighlights, winRate } from "../../utils/playerRanking";
import { Card } from "../ui/Card";

interface HighlightProps {
  icon: LucideIcon;
  label: string;
  player: PlayerAggregate;
  value: string;
}

function Highlight({ icon: Icon, label, player, value }: HighlightProps) {
  return (
    <Card padding="sm" className="flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--accent)]/15 text-[var(--accent)]">
        <Icon size={17} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs text-[var(--ink-soft)]">{label}</span>
        <span className="block truncate font-semibold">{player.name}</span>
      </span>
      <span className="ml-auto shrink-0 font-[var(--font-mono)] text-lg font-bold">{value}</span>
    </Card>
  );
}

/**
 * Os três destaques do elenco. Cada um só aparece quando alguém se qualifica:
 * grupo que ainda não marcou gol não tem artilheiro, e exibir um zerado seria
 * afirmar algo que não é verdade.
 */
export function PlayerHighlights({ players }: { players: PlayerAggregate[] }) {
  const { topScorer, bestWinRate, mostPresent } = pickHighlights(players);
  if (!topScorer && !bestWinRate && !mostPresent) return null;

  return (
    <div className="mb-6 grid gap-3 sm:grid-cols-3">
      {topScorer && <Highlight icon={Target} label="Artilheiro" player={topScorer} value={`${topScorer.goals}`} />}
      {bestWinRate && (
        <Highlight
          icon={Trophy}
          label="Melhor aproveitamento"
          player={bestWinRate}
          value={`${Math.round(winRate(bestWinRate) * 100)}%`}
        />
      )}
      {mostPresent && (
        <Highlight icon={CalendarCheck} label="Mais presente" player={mostPresent} value={`${mostPresent.peladas}`} />
      )}
    </div>
  );
}

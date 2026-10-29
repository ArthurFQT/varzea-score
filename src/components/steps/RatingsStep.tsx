import { ChevronLeft, ChevronRight, Sparkles, Trophy } from "lucide-react";
import { useMemo } from "react";
import type { RatedPlayer, Stars } from "../../types/player";
import { starString } from "../../utils/shareText";
import { StarPicker } from "../StarPicker";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";

interface RatingsStepProps {
  roster: RatedPlayer[];
  pendingStars: Record<string, Stars>;
  onPendingStarsChange: (key: string, stars: Stars) => void;
  saveStatus: string;
  onBack: () => void;
  onConfirm: () => void;
}

export function RatingsStep({ roster, pendingStars, onPendingStarsChange, saveStatus, onBack, onConfirm }: RatingsStepProps) {
  const unrated = useMemo(() => roster.filter((p) => p.stars === null), [roster]);
  const allRated = unrated.every((p) => Boolean(pendingStars[p.key]));

  const starGroups = useMemo(() => {
    const groups: Record<Stars, RatedPlayer[]> = { 5: [], 4: [], 3: [], 2: [], 1: [] };
    roster.forEach((p) => {
      const stars = p.stars ?? pendingStars[p.key];
      if (stars) groups[stars].push(p);
    });
    return groups;
  }, [roster, pendingStars]);

  return (
    <div className="anim-fade-up mt-4 space-y-5">
      {unrated.length > 0 && (
        <Card>
          <SectionHeader icon={Sparkles} tone="amber" title={`${unrated.length} jogador(es) sem nota ainda`} />
          <p className="mb-3 mt-2 text-xs text-[var(--ink-soft)]">
            Dê uma nota de 1 a 5 estrelas para cada um. Isso fica salvo para as próximas peladas.
          </p>
          <div className="anim-stagger divide-y divide-dashed divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--surface)]">
            {unrated.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <span className="text-sm">{p.name}</span>
                <StarPicker value={pendingStars[p.key]} onChange={(n) => onPendingStarsChange(p.key, n)} />
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <SectionHeader icon={Trophy} title="Ranking atual" />
        <div className="mt-3 space-y-3">
          {([5, 4, 3, 2, 1] as Stars[]).map((n) => (
            <div key={n}>
              <div className="mb-1 text-xs font-bold text-[var(--accent)]">{starString(n)}</div>
              <div className="flex flex-wrap gap-1.5">
                {starGroups[n].length === 0 ? (
                  <span className="text-xs text-[var(--ink-soft)]/60">—</span>
                ) : (
                  starGroups[n].map((p) => (
                    <span key={p.id} className="rounded-full bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--ink)]">
                      {p.name}
                    </span>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack}>
          <ChevronLeft size={16} /> voltar
        </Button>
        <div className="flex items-center gap-3">
          {saveStatus && <span className="text-xs text-[var(--ink-soft)]">{saveStatus}</span>}
          <Button onClick={onConfirm} disabled={!allRated}>
            Confirmar notas <ChevronRight size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}

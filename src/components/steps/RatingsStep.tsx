import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useMemo } from "react";
import type { RatedPlayer, Stars } from "../../types/player";
import { starString } from "../../utils/shareText";
import { StarPicker } from "../StarPicker";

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
    <div className="mt-4 space-y-5">
      {unrated.length > 0 && (
        <div className="rounded-2xl border border-amber-700 bg-zinc-900 p-5">
          <h2 className="font-semibold text-sm mb-1 flex items-center gap-2 text-amber-400">
            <Sparkles size={15} />
            {unrated.length} jogador(es) sem nota ainda
          </h2>
          <p className="text-xs text-zinc-500 mb-3">
            Dê uma nota de 1 a 5 estrelas para cada um. Isso fica salvo para as próximas peladas.
          </p>
          <div className="space-y-2">
            {unrated.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5">
                <span className="text-sm">{p.name}</span>
                <StarPicker value={pendingStars[p.key]} onChange={(n) => onPendingStarsChange(p.key, n)} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <h2 className="font-semibold text-sm mb-3">Ranking atual</h2>
        <div className="space-y-3">
          {([5, 4, 3, 2, 1] as Stars[]).map((n) => (
            <div key={n}>
              <div className="text-xs font-bold text-amber-400 mb-1">{starString(n)}</div>
              <div className="flex flex-wrap gap-1.5">
                {starGroups[n].length === 0 ? (
                  <span className="text-xs text-zinc-700">—</span>
                ) : (
                  starGroups[n].map((p) => (
                    <span key={p.id} className="text-xs bg-zinc-800 text-zinc-300 rounded-full px-2.5 py-1">
                      {p.name}
                    </span>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200 px-4 py-2.5">
          <ChevronLeft size={16} /> voltar
        </button>
        <div className="flex items-center gap-3">
          {saveStatus && <span className="text-xs text-zinc-500">{saveStatus}</span>}
          <button
            onClick={onConfirm}
            disabled={!allRated}
            className="flex items-center gap-1.5 bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 font-semibold text-sm px-4 py-2.5 rounded-lg hover:bg-emerald-400 transition-colors"
          >
            Confirmar notas <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

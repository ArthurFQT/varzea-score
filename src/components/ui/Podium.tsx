import { ChevronDown, ChevronUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { Card } from "./Card";
import { SectionHeader } from "./SectionHeader";

export interface PodiumEntry {
  key: string;
  name: string;
  value: number;
}

type PodiumTone = "emerald" | "sky" | "amber";

interface PodiumProps {
  icon: LucideIcon;
  title: string;
  unit: string;
  entries: PodiumEntry[];
  tone?: PodiumTone;
  emptyMessage?: string;
}

export function Podium({ icon, title, unit, entries, tone = "amber", emptyMessage = "Ainda não há registros neste período." }: PodiumProps) {
  const [showAll, setShowAll] = useState(false);
  const topThree = entries.slice(0, 3);

  return (
    <Card>
      <SectionHeader icon={icon} tone={tone} title={title} />
      {entries.length === 0 ? (
        <p className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-500">{emptyMessage}</p>
      ) : (
        <>
          <div className="anim-stagger mt-4 grid grid-cols-3 items-end gap-2">
            {[topThree[1], topThree[0], topThree[2]].map((entry, podiumIndex) => {
              if (!entry) return <div key={`empty-${podiumIndex}`} />;
              const place = podiumIndex === 1 ? 1 : podiumIndex === 0 ? 2 : 3;
              const accent = place === 1 ? "border-amber-400/40 bg-amber-400/10 text-amber-200" : place === 2 ? "border-zinc-500/40 bg-zinc-400/10 text-zinc-200" : "border-orange-700/40 bg-orange-700/10 text-orange-200";
              return (
                <div key={entry.key} className={`rounded-xl border p-3 text-center ${place === 1 ? "min-h-32" : "min-h-28"} ${accent}`}>
                  <span className="mx-auto mb-2 grid size-7 place-items-center rounded-full bg-black/20 text-xs font-black">{place}</span>
                  <p className="truncate text-xs font-bold">{entry.name}</p>
                  <strong className="mt-1 block text-2xl font-black tabular-nums">{entry.value}</strong>
                  <span className="text-[10px] opacity-70">{unit}</span>
                </div>
              );
            })}
          </div>
          {entries.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll((shown) => !shown)}
              className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg text-xs font-semibold text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"
            >
              {showAll ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {showAll ? "Mostrar somente o pódio" : `Exibir restante (${entries.length - 3})`}
            </button>
          )}
          {showAll && entries.length > 3 && (
            <ol start={4} className="anim-stagger mt-2 divide-y divide-zinc-800/80 rounded-xl border border-zinc-800 bg-zinc-950/50 px-3">
              {entries.slice(3).map((entry, index) => (
                <li key={entry.key} className="flex min-h-11 flex-wrap items-center justify-between gap-3 text-sm">
                  <span className="min-w-24 flex-1 truncate text-zinc-300"><span className="mr-3 font-mono text-xs text-zinc-500">{index + 4}º</span>{entry.name}</span>
                  <strong className="shrink-0 tabular-nums text-zinc-200">{entry.value} <span className="text-[10px] font-normal text-zinc-500">{unit}</span></strong>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </Card>
  );
}

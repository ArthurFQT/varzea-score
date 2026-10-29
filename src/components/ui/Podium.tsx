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
  const visible = showAll ? entries : entries.slice(0, 3);

  return (
    <Card>
      <SectionHeader icon={icon} tone={tone} title={title} />
      {entries.length === 0 ? (
        <p className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 text-sm text-[var(--ink-soft)]">{emptyMessage}</p>
      ) : (
        <>
          <ol className="anim-stagger mt-4 space-y-1.5">
            {visible.map((entry, index) => (
              <li
                key={entry.key}
                className={`flex items-center gap-3 px-3 py-2.5 ${
                  index === 0
                    ? "shape-pennant border border-[var(--accent)]/30 bg-[var(--accent)]/10"
                    : "rounded-lg border border-[var(--border)] bg-[var(--bg)]/60"
                }`}
                style={index === 0 ? { ["--pennant-notch" as string]: "10px" } : undefined}
              >
                <span
                  className={`grid size-7 shrink-0 place-items-center text-xs font-black ${
                    index === 0 ? "stamp rounded-md bg-[var(--accent)] text-[var(--accent-ink)]" : "rounded bg-[var(--surface)] text-[var(--ink-soft)]"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--ink)]">{entry.name}</span>
                <strong className="shrink-0 text-xl font-black tabular-nums text-[var(--ink)]">
                  {entry.value} <span className="text-[10px] font-normal uppercase text-[var(--ink-soft)]">{unit}</span>
                </strong>
              </li>
            ))}
          </ol>
          {entries.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll((shown) => !shown)}
              className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg text-xs font-semibold text-[var(--ink-soft)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
            >
              {showAll ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {showAll ? "Mostrar só o top 3" : `Exibir todos (${entries.length})`}
            </button>
          )}
        </>
      )}
    </Card>
  );
}

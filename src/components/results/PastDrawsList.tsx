import { CalendarDays, ChevronRight } from "lucide-react";
import type { DrawSummary } from "../../types/player";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";

interface PastDrawsListProps {
  draws: DrawSummary[];
}

export function PastDrawsList({ draws }: PastDrawsListProps) {
  if (draws.length === 0) {
    return (
      <Card className="anim-fade-up text-center">
        <p className="text-sm text-[var(--ink-soft)]">Nenhuma pelada registrada ainda.</p>
      </Card>
    );
  }

  return (
    <Card className="anim-fade-up">
      <SectionHeader icon={CalendarDays} title="Peladas anteriores" />
      <div className="anim-stagger mt-3 space-y-2">
        {draws.map((draw) => (
          <a
            key={draw.drawEventId}
            href={`/resultados/${draw.drawEventId}`}
            className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm transition-colors hover:border-[var(--brand)] hover:bg-[var(--brand)]/5"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-[var(--ink)]">{draw.title || "Pelada"}</p>
              <p className="text-xs text-[var(--ink-soft)]">{new Date(draw.createdAt).toLocaleDateString("pt-BR")}</p>
            </div>
            <ChevronRight size={16} className="shrink-0 text-[var(--ink-soft)]" />
          </a>
        ))}
      </div>
    </Card>
  );
}

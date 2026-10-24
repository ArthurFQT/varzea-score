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
        <p className="text-sm text-zinc-400">Nenhuma pelada registrada ainda.</p>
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
            className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm transition-colors hover:border-emerald-600 hover:bg-emerald-500/5"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-zinc-100">{draw.title || "Pelada"}</p>
              <p className="text-xs text-zinc-500">{new Date(draw.createdAt).toLocaleDateString("pt-BR")}</p>
            </div>
            <ChevronRight size={16} className="shrink-0 text-zinc-600" />
          </a>
        ))}
      </div>
    </Card>
  );
}

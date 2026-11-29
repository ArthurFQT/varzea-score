import { CalendarDays, Check, Link2, Pencil, Play, Users, X } from "lucide-react";
import type { EventStatus, EventSummary } from "../../types/event";
import { STATUS_LABEL, TYPE_LABEL, formatEventDate } from "../../utils/eventLabels";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

const BADGE_TONE: Record<EventStatus, "live" | "success" | "scheduled" | "finished" | "warning"> = {
  in_progress: "live",
  signups_open: "success",
  scheduled: "scheduled",
  finished: "finished",
  cancelled: "warning",
};

/** Só os avanços; cancelar fica à parte porque é destrutivo e não pertence à mesma fileira. */
const ADVANCE: { to: EventStatus; label: string; icon: typeof Play }[] = [
  { to: "signups_open", label: "Abrir inscrições", icon: Users },
  { to: "in_progress", label: "Iniciar", icon: Play },
  { to: "finished", label: "Finalizar", icon: Check },
];

interface EventCardProps {
  event: EventSummary;
  nextStatuses: EventStatus[];
  busy?: boolean;
  onAdvance: (status: EventStatus) => void;
  onCancel: () => void;
  onEdit: () => void;
  onOpen: () => void;
  onCopyLink: () => void;
  linkCopied?: boolean;
}

export function EventCard({
  event,
  nextStatuses,
  busy = false,
  onAdvance,
  onCancel,
  onEdit,
  onOpen,
  onCopyLink,
  linkCopied = false,
}: EventCardProps) {
  const advances = ADVANCE.filter((action) => nextStatuses.includes(action.to));
  const canCancel = nextStatuses.includes("cancelled");
  const capacity = [
    event.lineLimit === null ? null : `${event.lineLimit} na linha`,
    event.goalkeeperLimit === null ? null : `${event.goalkeeperLimit} no gol`,
  ].filter(Boolean);

  return (
    <Card padding="sm" className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onOpen}
            className="block truncate text-left font-[var(--font-display)] text-2xl font-bold leading-tight hover:underline"
          >
            {event.title}
          </button>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--ink-soft)]">
            <CalendarDays size={13} aria-hidden="true" />
            {formatEventDate(event.scheduledAt)}
            <span aria-hidden="true">·</span>
            {TYPE_LABEL[event.eventType]}
          </p>
        </div>
        <Badge tone={BADGE_TONE[event.status]} className="shrink-0">
          {STATUS_LABEL[event.status]}
        </Badge>
      </div>

      {event.description && <p className="line-clamp-2 text-sm text-[var(--ink-soft)]">{event.description}</p>}

      {capacity.length > 0 && (
        <p className="text-xs text-[var(--ink-soft)]">Vagas: {capacity.join(" · ")}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-dashed border-[var(--border)] pt-3">
        {advances.map(({ to, label, icon: Icon }) => (
          <Button key={to} size="sm" disabled={busy} onClick={() => onAdvance(to)} icon={<Icon size={14} />}>
            {label}
          </Button>
        ))}
        <Button size="sm" variant="secondary" onClick={onEdit} icon={<Pencil size={14} />}>
          Editar
        </Button>
        <Button size="sm" variant="secondary" onClick={onCopyLink} icon={<Link2 size={14} />}>
          {linkCopied ? "Copiado!" : "Copiar link"}
        </Button>
        {canCancel && (
          <Button size="sm" variant="ghost" disabled={busy} onClick={onCancel} icon={<X size={14} />} className="ml-auto">
            Cancelar
          </Button>
        )}
      </div>
    </Card>
  );
}

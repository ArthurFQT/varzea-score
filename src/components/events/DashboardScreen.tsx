import { CalendarDays, CalendarPlus, History, Radio, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { EventStatus, EventSummary } from "../../types/event";
import { createEvent, listEvents, updateEvent, updateEventStatus, type EventInput } from "../../utils/eventApi";
import { groupEventsForDashboard } from "../../utils/eventGrouping";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { ScreenHeadline } from "../ui/ScreenHeadline";
import { SectionHeader } from "../ui/SectionHeader";
import { EventCard } from "./EventCard";
import { EventFormModal } from "./EventFormModal";

/**
 * Transições oferecidas por estado. Espelha `nextStatuses` do servidor, que
 * continua sendo quem decide — aqui é só para não mostrar botão que o
 * servidor vai recusar com 409.
 */
const NEXT: Record<EventStatus, EventStatus[]> = {
  scheduled: ["signups_open", "in_progress", "cancelled"],
  signups_open: ["in_progress", "cancelled"],
  in_progress: ["finished", "cancelled"],
  finished: [],
  cancelled: [],
};

interface DashboardScreenProps {
  /** Entra no evento: carrega o sorteio dele e vai para a tela de preparar. */
  onOpenEvent: (event: EventSummary) => void;
}

export function DashboardScreen({ onOpenEvent }: DashboardScreenProps) {
  const [events, setEvents] = useState<EventSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<EventSummary | null>(null);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setEvents(await listEvents());
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Não deu para carregar a agenda.");
    }
  }, []);

  // Busca inicial da agenda. É sincronização com um sistema externo (a API),
  // que é exatamente para o que o efeito serve; nada aqui deriva de render.
  useEffect(() => {
    let active = true;
    listEvents()
      .then((list) => active && setEvents(list))
      .catch((loadError: unknown) =>
        active && setError(loadError instanceof Error ? loadError.message : "Não deu para carregar a agenda.")
      );
    return () => {
      active = false;
    };
  }, []);

  const groups = useMemo(() => groupEventsForDashboard(events ?? []), [events]);

  async function advance(event: EventSummary, status: EventStatus) {
    setBusyId(event.id);
    try {
      await updateEventStatus(event.id, status);
      await refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Não deu para mudar o estado.");
    } finally {
      setBusyId(null);
    }
  }

  async function copyLink(event: EventSummary) {
    await navigator.clipboard.writeText(`${window.location.origin}/evento/${event.id}`);
    setCopiedId(event.id);
    window.setTimeout(() => setCopiedId((current) => (current === event.id ? null : current)), 2000);
  }

  async function save(input: EventInput) {
    if (editing) await updateEvent(editing.id, input);
    else await createEvent(input);
    await refresh();
  }

  function renderBand(
    icon: LucideIcon,
    tone: "emerald" | "sky" | "amber",
    title: string,
    subtitle: string,
    list: EventSummary[],
    emptyMessage: string
  ) {
    return (
      <section className="mb-8">
        <SectionHeader icon={icon} tone={tone} title={title} subtitle={subtitle} className="mb-3" />
        {list.length === 0 ? (
          <p className="py-4 text-sm text-[var(--ink-soft)]">{emptyMessage}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {list.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                nextStatuses={NEXT[event.status]}
                busy={busyId === event.id}
                linkCopied={copiedId === event.id}
                onAdvance={(status) => void advance(event, status)}
                onCancel={() => void advance(event, "cancelled")}
                onEdit={() => setEditing(event)}
                onOpen={() => onOpenEvent(event)}
                onCopyLink={() => void copyLink(event)}
              />
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <>
      <ScreenHeadline
        eyebrow="Agenda"
        title="Eventos"
        className="mb-5"
        action={
          <Button onClick={() => setCreating(true)} icon={<CalendarPlus size={16} />}>
            Novo evento
          </Button>
        }
      />

      {error && (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      )}

      {events === null ? (
        <p className="text-sm text-[var(--ink-soft)]">Carregando a agenda...</p>
      ) : (
        <>
          {renderBand(Radio, "amber", "Acontecendo agora", "bola rolando", groups.live, "Nada em andamento.")}
          {renderBand(
            CalendarDays,
            "emerald",
            "Próximos",
            "agendados e com inscrição aberta",
            groups.upcoming,
            "Nenhum evento marcado. Crie o próximo no botão acima."
          )}
          {renderBand(History, "sky", "Encerrados", "histórico", groups.past, "Ainda não há evento encerrado.")}
        </>
      )}

      {(creating || editing) && (
        <EventFormModal
          event={editing ?? undefined}
          onSubmit={save}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

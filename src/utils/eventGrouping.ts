import type { EventStatus, EventSummary } from "../types/event";

export interface DashboardGroups {
  /** Acontecendo agora. Em cima, porque é o que exige ação. */
  live: EventSummary[];
  /** Agendados e com inscrição aberta, do mais próximo ao mais distante. */
  upcoming: EventSummary[];
  /** Finalizados e cancelados, do mais recente para trás. */
  past: EventSummary[];
}

const LIVE: EventStatus[] = ["in_progress"];
const UPCOMING: EventStatus[] = ["signups_open", "scheduled"];

/** Data que representa o evento numa linha do tempo; cai na criação quando não há data marcada. */
function timelineDate(event: EventSummary): number {
  return new Date(event.scheduledAt ?? event.createdAt).getTime();
}

/**
 * Divide a agenda nas três faixas do dashboard.
 *
 * "Próximos" junta agendado e inscrição aberta de propósito: para quem
 * organiza, os dois são a mesma pergunta — o que vem por aí —, e o cartão já
 * mostra em qual dos dois estados cada um está.
 */
export function groupEventsForDashboard(events: EventSummary[]): DashboardGroups {
  const live = events.filter((event) => LIVE.includes(event.status));
  const upcoming = events.filter((event) => UPCOMING.includes(event.status));
  const past = events.filter((event) => event.status === "finished" || event.status === "cancelled");

  // Sem data marcada não significa "primeiro da fila": vai para o fim.
  upcoming.sort((left, right) => {
    if (left.scheduledAt && right.scheduledAt) return timelineDate(left) - timelineDate(right);
    if (left.scheduledAt !== right.scheduledAt) return left.scheduledAt ? -1 : 1;
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });

  past.sort((left, right) => timelineDate(right) - timelineDate(left));
  live.sort((left, right) => new Date(right.startedAt ?? right.createdAt).getTime() - new Date(left.startedAt ?? left.createdAt).getTime());

  return { live, upcoming, past };
}

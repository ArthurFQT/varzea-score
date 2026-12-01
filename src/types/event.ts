export const EVENT_STATUSES = ["scheduled", "signups_open", "in_progress", "finished", "cancelled"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];
export type EventType = "pelada" | "tournament";

/** Evento como a API devolve: datas em ISO, porque atravessaram JSON. */
export interface EventSummary {
  id: string;
  title: string;
  status: EventStatus;
  eventType: EventType;
  scheduledAt: string | null;
  description: string | null;
  formatNotes: string | null;
  lineLimit: number | null;
  goalkeeperLimit: number | null;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  cancelledAt: string | null;
}

export interface EventDetail extends EventSummary {
  nextStatuses: EventStatus[];
}

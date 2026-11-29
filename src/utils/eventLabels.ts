import type { EventStatus, EventType } from "../types/event";

export const STATUS_LABEL: Record<EventStatus, string> = {
  scheduled: "Agendado",
  signups_open: "Inscrições abertas",
  in_progress: "Em andamento",
  finished: "Finalizado",
  cancelled: "Cancelado",
};

export const TYPE_LABEL: Record<EventType, string> = {
  pelada: "Pelada",
  tournament: "Torneio",
};

export function formatEventDate(iso: string | null): string {
  if (!iso) return "sem data marcada";
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

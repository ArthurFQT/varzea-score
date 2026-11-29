import type { EventDetail, EventStatus, EventSummary, EventType } from "../types/event";
import { apiRequest } from "./apiClient";

export interface EventInput {
  title: string;
  eventType: EventType;
  scheduledAt: string | null;
  description: string | null;
  formatNotes: string | null;
  lineLimit: number | null;
  goalkeeperLimit: number | null;
}

export function listEvents(): Promise<EventSummary[]> {
  return apiRequest<EventSummary[]>("/events");
}

export function getActiveEvent(): Promise<EventSummary | null> {
  return apiRequest<EventSummary | null>("/events/active");
}

export function getEvent(eventId: string): Promise<EventDetail> {
  return apiRequest<EventDetail>(`/events/${eventId}`);
}

export function createEvent(input: EventInput): Promise<EventSummary> {
  return apiRequest<EventSummary>("/events", { method: "POST", body: JSON.stringify(input) });
}

export function updateEvent(eventId: string, input: Partial<EventInput>): Promise<EventSummary> {
  return apiRequest<EventSummary>(`/events/${eventId}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function updateEventStatus(eventId: string, status: EventStatus): Promise<EventSummary> {
  return apiRequest<EventSummary>(`/events/${eventId}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
}

export function getCurrentDrawForEvent(eventId: string): Promise<{ drawEventId: string | null }> {
  return apiRequest<{ drawEventId: string | null }>(`/events/${eventId}/draws/current`);
}

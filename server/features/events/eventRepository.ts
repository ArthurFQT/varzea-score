import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { drawEvents, events } from "../../db/schema.js";
import { canTransition, pickActiveEvent, type EventStatus } from "./eventLifecycle.pure.js";
import type { CreateEventInput, UpdateEventInput } from "./eventSchemas.js";

export interface EventRow {
  id: string;
  title: string;
  status: EventStatus;
  eventType: "pelada" | "tournament";
  scheduledAt: Date | null;
  description: string | null;
  formatNotes: string | null;
  lineLimit: number | null;
  goalkeeperLimit: number | null;
  createdAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
  cancelledAt: Date | null;
}

/** Erro de regra de negócio, para o handler responder 409 em vez de 500. */
export class InvalidTransitionError extends Error {
  statusCode = 409;
  constructor(from: EventStatus, to: EventStatus) {
    super(`Não dá para ir de "${from}" para "${to}".`);
  }
}

function toDate(value: string | null | undefined): Date | null | undefined {
  if (value === undefined) return undefined;
  return value === null ? null : new Date(value);
}

export async function listEvents(filter: { status?: EventStatus[] } = {}): Promise<EventRow[]> {
  const query = db.select().from(events);
  const rows = filter.status?.length
    ? await query.where(inArray(events.status, filter.status)).orderBy(desc(events.createdAt))
    : await query.orderBy(desc(events.createdAt));
  return rows as EventRow[];
}

export async function getEventById(id: string): Promise<EventRow | null> {
  const [row] = await db.select().from(events).where(eq(events.id, id));
  return (row as EventRow) ?? null;
}

/**
 * O evento que a aplicação abre por padrão. A escolha é feita em memória por
 * `pickActiveEvent`, e não por ORDER BY, para ser a mesma regra testada e não
 * duas implementações que podem divergir.
 */
export async function getActiveEvent(): Promise<EventRow | null> {
  const rows = (await db
    .select()
    .from(events)
    .where(inArray(events.status, ["scheduled", "signups_open", "in_progress"]))) as EventRow[];
  return pickActiveEvent(rows);
}

export async function createEvent(input: CreateEventInput, createdByUserId: string): Promise<EventRow> {
  const [row] = await db
    .insert(events)
    .values({
      title: input.title,
      eventType: input.eventType,
      scheduledAt: toDate(input.scheduledAt) ?? null,
      description: input.description ?? null,
      formatNotes: input.formatNotes ?? null,
      lineLimit: input.lineLimit ?? null,
      goalkeeperLimit: input.goalkeeperLimit ?? null,
      createdByUserId,
    })
    .returning();
  return row as EventRow;
}

export async function updateEvent(id: string, patch: UpdateEventInput): Promise<EventRow | null> {
  const [row] = await db
    .update(events)
    .set({
      ...(patch.title !== undefined && { title: patch.title }),
      ...(patch.eventType !== undefined && { eventType: patch.eventType }),
      ...(patch.scheduledAt !== undefined && { scheduledAt: toDate(patch.scheduledAt) ?? null }),
      ...(patch.description !== undefined && { description: patch.description }),
      ...(patch.formatNotes !== undefined && { formatNotes: patch.formatNotes }),
      ...(patch.lineLimit !== undefined && { lineLimit: patch.lineLimit }),
      ...(patch.goalkeeperLimit !== undefined && { goalkeeperLimit: patch.goalkeeperLimit }),
    })
    .where(eq(events.id, id))
    .returning();
  return (row as EventRow) ?? null;
}

/** Carimba a data do estado novo, para o dashboard não ter que inferir quando algo aconteceu. */
const STAMP: Partial<Record<EventStatus, "startedAt" | "finishedAt" | "cancelledAt">> = {
  in_progress: "startedAt",
  finished: "finishedAt",
  cancelled: "cancelledAt",
};

export async function updateEventStatus(id: string, to: EventStatus): Promise<EventRow | null> {
  const current = await getEventById(id);
  if (!current) return null;
  if (!canTransition(current.status, to)) throw new InvalidTransitionError(current.status, to);

  const stamp = STAMP[to];
  const [row] = await db
    .update(events)
    .set({ status: to, ...(stamp && { [stamp]: new Date() }) })
    .where(eq(events.id, id))
    .returning();
  return (row as EventRow) ?? null;
}

/**
 * Sorteio atual de um evento: o mais recente que pertence a ele.
 *
 * Substitui a janela de 48 horas que existia em `getLatestDraw`. O recorte
 * agora é o evento escolhido, não o relógio, então um torneio marcado para
 * dezembro continua alcançável em novembro.
 */
export async function getCurrentDrawIdForEvent(eventId: string): Promise<string | null> {
  const [row] = await db
    .select({ id: drawEvents.id })
    .from(drawEvents)
    .where(eq(drawEvents.eventId, eventId))
    .orderBy(desc(drawEvents.createdAt))
    .limit(1);
  return row?.id ?? null;
}

/**
 * Sorteios legados: criados antes de existir evento, e por isso sem vínculo.
 * Continuam acessíveis para não sumir histórico da tela.
 */
export async function countOrphanDraws(): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(drawEvents)
    .where(and(isNull(drawEvents.eventId)));
  return row?.n ?? 0;
}

import { z } from "zod";
import { EVENT_STATUSES } from "./eventLifecycle.pure.js";

export const eventStatusSchema = z.enum(EVENT_STATUSES);
export const eventTypeSchema = z.enum(["pelada", "tournament"]);

export const createEventSchema = z.object({
  title: z.string().trim().min(1).max(160),
  eventType: eventTypeSchema.default("pelada"),
  // ISO 8601; nulo é legítimo, porque nem toda pelada tem horário marcado.
  scheduledAt: z.string().datetime().nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  formatNotes: z.string().trim().max(500).nullable().optional(),
  lineLimit: z.number().int().min(1).max(200).nullable().optional(),
  goalkeeperLimit: z.number().int().min(1).max(50).nullable().optional(),
});
export type CreateEventInput = z.infer<typeof createEventSchema>;

/** Tudo opcional, mas pelo menos um campo: PATCH vazio é quase sempre engano do cliente. */
export const updateEventSchema = createEventSchema
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, { message: "Informe ao menos um campo." });
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const updateEventStatusSchema = z.object({ status: eventStatusSchema });

/** Filtro da listagem. `status` aceita repetição: ?status=scheduled&status=signups_open */
export const listEventsQuerySchema = z.object({
  status: z
    .union([eventStatusSchema, z.array(eventStatusSchema)])
    .optional()
    .transform((value) => (value === undefined ? undefined : Array.isArray(value) ? value : [value])),
});

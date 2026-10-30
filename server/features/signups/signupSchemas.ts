import { z } from "zod";

export const eventTypeSchema = z.enum(["pelada", "tournament"]);

const scheduledAtField = z
  .string()
  .trim()
  .min(1)
  .transform((value) => new Date(value))
  .refine((date) => !Number.isNaN(date.getTime()), "Data/horário inválido")
  .nullable()
  .optional();

const formatNotesField = z.string().trim().max(500).nullable().optional();

export const openWindowSchema = z.object({
  title: z.string().trim().min(1).max(160),
  eventType: eventTypeSchema.default("pelada"),
  scheduledAt: scheduledAtField,
  formatNotes: formatNotesField,
});
export type OpenWindowInput = z.infer<typeof openWindowSchema>;

export const updateWindowDetailsSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  eventType: eventTypeSchema.optional(),
  scheduledAt: scheduledAtField,
  formatNotes: formatNotesField,
});
export type UpdateWindowDetailsInput = z.infer<typeof updateWindowDetailsSchema>;

export const confirmSchema = z.object({
  wantsGoalkeeper: z.boolean().default(false),
});
export type ConfirmInput = z.infer<typeof confirmSchema>;

export const linkPlayerSchema = z.object({
  playerKey: z.string().trim().min(1).max(160).nullable(),
});
export type LinkPlayerInput = z.infer<typeof linkPlayerSchema>;

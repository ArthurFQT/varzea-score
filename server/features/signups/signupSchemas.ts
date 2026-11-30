import { z } from "zod";

const limitField = z.number().int().min(1).max(999).nullable().optional();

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
  lineLimit: limitField,
  goalkeeperLimit: limitField,
  eventType: eventTypeSchema.default("pelada"),
  scheduledAt: scheduledAtField,
  formatNotes: formatNotesField,
});
export type OpenWindowInput = z.infer<typeof openWindowSchema>;

export const updateLimitsSchema = z.object({
  lineLimit: limitField,
  goalkeeperLimit: limitField,
});
export type UpdateLimitsInput = z.infer<typeof updateLimitsSchema>;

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

/** Convidado: o admin digita o nome de quem confirmou por fora. */
export const guestSignupSchema = z.object({
  name: z.string().trim().min(1).max(160),
  wantsGoalkeeper: z.boolean().default(false),
});

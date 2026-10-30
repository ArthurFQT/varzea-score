import { z } from "zod";

const limitField = z.number().int().min(1).max(999).nullable().optional();

export const openWindowSchema = z.object({
  title: z.string().trim().min(1).max(160),
  lineLimit: limitField,
  goalkeeperLimit: limitField,
});
export type OpenWindowInput = z.infer<typeof openWindowSchema>;

export const updateLimitsSchema = z.object({
  lineLimit: limitField,
  goalkeeperLimit: limitField,
});
export type UpdateLimitsInput = z.infer<typeof updateLimitsSchema>;

export const confirmSchema = z.object({
  wantsGoalkeeper: z.boolean().default(false),
});
export type ConfirmInput = z.infer<typeof confirmSchema>;

export const linkPlayerSchema = z.object({
  playerKey: z.string().trim().min(1).max(160).nullable(),
});
export type LinkPlayerInput = z.infer<typeof linkPlayerSchema>;

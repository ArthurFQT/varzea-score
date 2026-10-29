import { z } from "zod";

export const openWindowSchema = z.object({
  title: z.string().trim().min(1).max(160),
});
export type OpenWindowInput = z.infer<typeof openWindowSchema>;

export const confirmSchema = z.object({
  wantsGoalkeeper: z.boolean().default(false),
});
export type ConfirmInput = z.infer<typeof confirmSchema>;

export const linkPlayerSchema = z.object({
  playerKey: z.string().trim().min(1).max(160).nullable(),
});
export type LinkPlayerInput = z.infer<typeof linkPlayerSchema>;

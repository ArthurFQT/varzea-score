import { z } from "zod";
import { crestDataUrlSchema } from "./crest.pure.js";

/** #rgb, #rrggbb ou #rrggbbaa. */
const hexColor = z.string().regex(/^#[0-9a-fA-F]{3,8}$/, "Cor inválida. Use hexadecimal, como #2f6b3c.");

export const createClubSchema = z.object({
  name: z.string().trim().min(1).max(80),
  /** Sigla para onde o nome inteiro não cabe: tabela, placar, overlay. */
  shortName: z.string().trim().min(1).max(12).nullable().optional(),
  crest: crestDataUrlSchema.optional(),
  primaryColor: hexColor.nullable().optional(),
  secondaryColor: hexColor.nullable().optional(),
});
export type CreateClubInput = z.infer<typeof createClubSchema>;

/** Plantel: a ordem da lista é a ordem guardada. */
export const clubPlayersSchema = z.object({
  playerKeys: z.array(z.string().trim().min(1).max(160)).max(60),
});

export const updateClubSchema = createClubSchema
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, { message: "Informe ao menos um campo." });
export type UpdateClubInput = z.infer<typeof updateClubSchema>;

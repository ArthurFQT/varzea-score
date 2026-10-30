import { z } from "zod";

export const starsSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);
export const positionSchema = z.enum(["line", "goalkeeper"]);

export const playerSchema = z.object({
  key: z.string().trim().min(1).max(160),
  name: z.string().trim().min(1).max(160),
  stars: starsSchema,
  preferredPosition: positionSchema.optional(),
});

export const bulkPlayersSchema = z.object({
  players: z.array(playerSchema).max(500),
});

export const importPlayersSchema = z.object({
  database: z.record(
    z.string().trim().min(1).max(160),
    z.object({
      name: z.string().trim().min(1).max(160),
      stars: starsSchema,
      preferredPosition: positionSchema.optional(),
    })
  ),
});

export const updateStarsSchema = z.object({
  stars: starsSchema,
});

export const updatePositionSchema = z.object({
  preferredPosition: positionSchema,
});

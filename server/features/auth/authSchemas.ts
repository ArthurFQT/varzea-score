import { z } from "zod";

export const userRoleSchema = z.enum(["admin", "player"]);
export type UserRole = z.infer<typeof userRoleSchema>;

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(8).max(72),
  // Obrigatório apenas quando playerKey não é informado: quem vincula um perfil herda o nome dele.
  name: z.string().trim().min(1).max(160).nullable().optional(),
  playerKey: z.string().trim().min(1).max(160).nullable().optional(),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(1).max(72),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const updateRoleSchema = z.object({
  role: userRoleSchema,
});
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

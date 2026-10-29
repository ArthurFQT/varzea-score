import { count, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "../../db/client.js";
import { users } from "../../db/schema.js";
import type { PublicUser, RegisterInput, UserRole } from "./authSchemas.js";

const SALT_ROUNDS = 10;

function toPublicUser(row: typeof users.$inferSelect): PublicUser {
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

export async function countUsers(filter?: { role?: UserRole }) {
  const query = db.select({ value: count() }).from(users);
  const rows = filter?.role ? await query.where(eq(users.role, filter.role)) : await query;
  return rows[0]?.value ?? 0;
}

export async function createUser(input: RegisterInput): Promise<PublicUser> {
  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const role: UserRole = (await countUsers()) === 0 ? "admin" : "player";

  const [row] = await db
    .insert(users)
    .values({ email: input.email, passwordHash, name: input.name, role })
    .returning();

  return toPublicUser(row);
}

export async function findUserByEmail(email: string) {
  const [row] = await db
    .select()
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()));

  return row ?? null;
}

export async function findUserById(id: string) {
  const [row] = await db.select().from(users).where(eq(users.id, id));
  return row ?? null;
}

export async function verifyPassword(user: typeof users.$inferSelect, password: string) {
  return bcrypt.compare(password, user.passwordHash);
}

export async function listUsers(): Promise<PublicUser[]> {
  const rows = await db.select().from(users).orderBy(users.createdAt);
  return rows.map(toPublicUser);
}

export async function updateUserRole(id: string, role: UserRole): Promise<PublicUser> {
  const target = await findUserById(id);
  if (!target) {
    throw Object.assign(new Error("User not found"), { statusCode: 404 });
  }

  if (target.role === "admin" && role !== "admin" && (await countUsers({ role: "admin" })) <= 1) {
    throw Object.assign(new Error("Nao e possivel rebaixar o ultimo admin restante."), { statusCode: 409 });
  }

  const [row] = await db.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, id)).returning();

  return toPublicUser(row);
}

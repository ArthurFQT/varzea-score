import { z } from "zod";

export function uuidParams<Keys extends string>(...keys: Keys[]) {
  return z.object(
    Object.fromEntries(keys.map((key) => [key, z.string().uuid()])) as Record<Keys, z.ZodString>
  );
}

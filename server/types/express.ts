import type { UserRole } from "../features/auth/authSchemas.js";

/**
 * `request.user`, preenchido por `requireAuth`/`requireAdmin`.
 *
 * Isto é um módulo (`.ts` com import), não um ambiente (`.d.ts`), de
 * propósito: um `.d.ts` só entra na compilação se o tsconfig o incluir, e a
 * Vercel type-checa `api/` com o `tsconfig.json` da raiz, que tem
 * `"files": []` e nunca o via — eram 11 erros `TS2339` por build. Como
 * módulo, a augmentation viaja pelo import de `app.ts` e vale em qualquer
 * configuração que alcance o servidor.
 */
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: UserRole };
    }
  }
}

/**
 * Aplica todas as migrações pendentes no banco de DATABASE_URL, na ordem.
 *
 * `db:push` sozinho não serve: ele deriva DDL do schema e não copia linha
 * nenhuma, e a 0009 é justamente a que move signup_windows para events. Sem
 * ela, o push cria events vazia e a chave estrangeira de signups não valida.
 *
 *   npm run db:migrate
 */
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const arquivos = readdirSync("drizzle")
  .filter((nome) => nome.endsWith(".sql"))
  .sort();

console.log(`${arquivos.length} migração(ões) em drizzle/\n`);

for (const arquivo of arquivos) {
  console.log(`--- ${arquivo}`);
  execFileSync("npx", ["tsx", join("scripts", "run-sql.ts"), join("drizzle", arquivo)], {
    stdio: ["ignore", "inherit", "inherit"],
    shell: process.platform === "win32",
  });
  console.log();
}

console.log("=== estado final ===");
execFileSync("npx", ["tsx", join("scripts", "check-db.ts")], {
  stdio: ["ignore", "inherit", "inherit"],
  shell: process.platform === "win32",
});

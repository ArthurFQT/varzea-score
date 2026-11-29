/**
 * Aplica um arquivo .sql de `drizzle/` no banco apontado por DATABASE_URL.
 *
 * Existe porque o projeto migra com `db:push`, que só sabe acertar o formato
 * do schema — migração de dados (copiar linha, preencher coluna nova) ele não
 * faz. E `drizzle-kit migrate` não serve aqui: o histórico em `drizzle/`
 * bifurcou entre `main` e `v2`, então o journal não descreve o que o banco de
 * fato tem.
 *
 * Imprime a contagem das tabelas antes e depois. Nenhuma migração deste
 * projeto pode reduzir uma contagem; se reduzir, é bug, não intenção.
 *
 *   npx tsx scripts/run-sql.ts drizzle/0009_events.sql
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const TRACKED = [
  "users",
  "players",
  "draw_events",
  "teams",
  "team_players",
  "matches",
  "goals",
  "signup_windows",
  "signups",
];

const file = process.argv[2];
if (!file) throw new Error("Informe o arquivo .sql. Ex: npx tsx scripts/run-sql.ts drizzle/0009_events.sql");

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL ausente. Copie .env.example para .env.");

const sql = neon(databaseUrl);

async function countRows(): Promise<Record<string, number | null>> {
  const counts: Record<string, number | null> = {};
  for (const table of TRACKED) {
    try {
      const rows = (await sql.query(`select count(*)::int as n from "${table}"`)) as { n: number }[];
      counts[table] = rows[0].n;
    } catch {
      counts[table] = null; // tabela ainda não existe
    }
  }
  return counts;
}

const before = await countRows();
console.log("antes: ", before);

const statements = readFileSync(file, "utf-8")
  .split("--> statement-breakpoint")
  .map((statement) => statement.trim())
  .filter(Boolean);

for (const [index, statement] of statements.entries()) {
  const label = statement.split("\n").find((line) => line.trim() && !line.trim().startsWith("--")) ?? statement;
  try {
    await sql.query(statement);
    console.log(`  ${index + 1}/${statements.length} ok   ${label.slice(0, 72)}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Rodar de novo não pode quebrar: o que já existe é sucesso, não erro.
    if (/already exists|duplicate/i.test(message)) {
      console.log(`  ${index + 1}/${statements.length} pulo ${label.slice(0, 72)} (já aplicado)`);
      continue;
    }
    console.error(`  ${index + 1}/${statements.length} FALHA ${label.slice(0, 72)}\n    ${message}`);
    process.exit(1);
  }
}

const after = await countRows();
console.log("depois:", after);

const shrunk = TRACKED.filter((table) => (before[table] ?? 0) > (after[table] ?? 0));
if (shrunk.length > 0) {
  console.error(`PERDA DE DADOS em: ${shrunk.join(", ")}`);
  process.exit(1);
}
console.log("nenhuma tabela encolheu.");

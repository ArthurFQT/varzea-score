/**
 * Diz se `db:push` sozinho basta para o banco apontado por DATABASE_URL.
 *
 * Só lê. Existe porque a resposta não é a mesma para todo banco: `db:push`
 * deriva DDL do schema e não copia linha nenhuma, então ele é seguro quando
 * não há dado antigo para migrar — e destrutivo quando há.
 *
 *   npx tsx scripts/check-db.ts
 */
import "dotenv/config";
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL ausente.");

const sql = neon(databaseUrl);
const host = new URL(databaseUrl.replace(/^postgres(ql)?:/, "http:")).host;
console.log(`banco: ${host}\n`);

async function existe(tabela: string): Promise<boolean> {
  const rows = (await sql.query(`select to_regclass($1) is not null as ok`, [`public.${tabela}`])) as { ok: boolean }[];
  return rows[0].ok;
}

async function contar(tabela: string): Promise<number> {
  const rows = (await sql.query(`select count(*)::int as n from "${tabela}"`)) as { n: number }[];
  return rows[0].n;
}

const bloqueios: string[] = [];

// Conta é por banco: trocar o DATABASE_URL troca quem consegue entrar. Sem
// isso aqui, "senha errada" no login parece bug e é só outra tabela users.
if (await existe("users")) {
  const rows = (await sql.query(
    `select count(*)::int as total,
            count(*) filter (where role = 'admin')::int as admins
       from users`
  )) as { total: number; admins: number }[];
  const { total, admins } = rows[0];
  console.log(`users: ${total} conta(s), ${admins} admin(s)`);
  if (total === 0) console.log("  -> ninguém cadastrado: o primeiro cadastro vira admin");
} else {
  console.log("users: não existe");
}


// 1. A 0009 copia signup_windows para events. push cria events vazia e depois
//    oferece dropar signup_windows: o histórico de inscrição iria junto.
const temEvents = await existe("events");

if (await existe("signup_windows")) {
  const n = await contar("signup_windows");
  // Tabela com linha não é o mesmo que linha por copiar: a 0009 usa
  // ON CONFLICT DO NOTHING, então rodar de novo deixa a origem intacta.
  // O que importa é se sobrou alguma que não chegou em events.
  const pendentes = temEvents
    ? ((await sql.query(
        `select count(*)::int as n from signup_windows w
          where not exists (select 1 from events e where e.id = w.id)`
      )) as { n: number }[])[0].n
    : n;
  console.log(`signup_windows: existe, ${n} linha(s), ${pendentes} ainda fora de events`);
  if (pendentes > 0) {
    bloqueios.push(`${pendentes} linha(s) de signup_windows só chegam em events pela 0009; push não copia nada`);
  }
} else {
  console.log("signup_windows: não existe");
}

if (await existe("signups")) {
  const n = await contar("signups");
  console.log(`signups: existe, ${n} linha(s)`);
  if (n > 0 && !temEvents) {
    bloqueios.push(`${n} inscrição(ões) apontam para signup_windows; a FK só é remontada pela 0009`);
  }
} else {
  console.log("signups: não existe");
}

console.log(`events: ${temEvents ? `já existe, ${await contar("events")} linha(s)` : "não existe"}`);

// 2. A restrição da 0014 não nasce se já houver duplicata; o ALTER falha e o
//    push inteiro não aplica nada.
if (await existe("teams")) {
  const rows = (await sql.query(`
    select count(*)::int as n from (
      select draw_event_id, sort_order from teams
      group by draw_event_id, sort_order having count(*) > 1
    ) d
  `)) as { n: number }[];
  console.log(`teams: ${await contar("teams")} linha(s), ${rows[0].n} posição(ões) duplicada(s)`);
  if (rows[0].n > 0) {
    bloqueios.push(`${rows[0].n} posição(ões) duplicada(s) em teams: o unique da 0014 não é criado, e push aborta`);
  }
} else {
  console.log("teams: não existe");
}

console.log();
if (bloqueios.length === 0) {
  console.log("db:push sozinho serve neste banco. Nada a migrar antes.");
} else {
  console.log("db:push sozinho NÃO serve. Motivos:");
  for (const motivo of bloqueios) console.log(`  - ${motivo}`);
  console.log("\nRode as migrações de drizzle/ com scripts/run-sql.ts antes do push.");
}

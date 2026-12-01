/**
 * Mexe numa conta do banco de DATABASE_URL: trocar senha ou promover a admin.
 *
 * Existe porque o app não tem "esqueci a senha" e a regra de admin só vale no
 * primeiro cadastro — depois disso, promover é no banco. Nada aqui apaga nada.
 *
 *   npx tsx scripts/conta.ts senha    email@dominio      # senha vem pelo stdin
 *   npx tsx scripts/conta.ts promover email@dominio
 *
 * Sem --confirmar, só mostra o que faria.
 */
import "dotenv/config";
import { createInterface } from "node:readline";
import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";

const [comando, email] = process.argv.slice(2);
const confirmar = process.argv.includes("--confirmar");

if (!comando || !email || !["senha", "promover"].includes(comando)) {
  console.error("uso: npx tsx scripts/conta.ts <senha|promover> <email> [--confirmar]");
  process.exit(1);
}

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL ausente.");
const sql = neon(url);

console.log(`banco: ${new URL(url.replace(/^postgres(ql)?:/, "http:")).host}`);

const achados = (await sql.query(`select id, email, role from users where lower(email) = lower($1)`, [
  email,
])) as { id: string; email: string; role: string }[];

if (achados.length === 0) {
  console.error(`\nNenhuma conta com ${email}. Contas existentes:`);
  const todas = (await sql.query(`select email, role from users order by created_at`)) as {
    email: string;
    role: string;
  }[];
  for (const u of todas) console.error(`  ${u.role.padEnd(6)} ${u.email}`);
  process.exit(1);
}

const alvo = achados[0];
console.log(`conta: ${alvo.email} (${alvo.role})\n`);

if (comando === "promover") {
  if (alvo.role === "admin") {
    console.log("Já é admin. Nada a fazer.");
    process.exit(0);
  }
  if (!confirmar) {
    console.log("Faria: role = 'admin'. Rode de novo com --confirmar.");
    process.exit(0);
  }
  await sql.query(`update users set role = 'admin' where id = $1`, [alvo.id]);
  console.log("Pronto: agora é admin.");
  process.exit(0);
}

// A senha entra por stdin para não ficar no histórico do shell nem no ps.
// Uma linha, terminada por Enter: esperar o fim do stdin obrigaria a um
// Ctrl+Z no Windows, que ninguém adivinha.
const leitor = createInterface({ input: process.stdin, output: process.stderr, terminal: false });
process.stderr.write("nova senha (digite e dê Enter): ");
const senha = ((await leitor[Symbol.asyncIterator]().next()).value ?? "").toString().trim();
leitor.close();

if (senha.length < 8) {
  console.error("Senha muito curta: mínimo 8 caracteres.");
  process.exit(1);
}

if (!confirmar) {
  console.log(`Faria: trocar a senha de ${alvo.email} (${senha.length} caracteres). Rode de novo com --confirmar.`);
  process.exit(0);
}

await sql.query(`update users set password_hash = $1 where id = $2`, [await bcrypt.hash(senha, 10), alvo.id]);
console.log("Pronto: senha trocada.");

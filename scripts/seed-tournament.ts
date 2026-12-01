/**
 * Monta um torneio completo e finalizado, passando pela API como o app passa.
 *
 * Existe para inspecionar a tela de torneio e os cards de divulgação com dado
 * realista — quatro clubes com escudo, fase de grupos inteira e final — sem
 * clicar cinquenta vezes. Script de desenvolvimento: fala com a API local e
 * não é importado por nada da aplicação.
 *
 *   npm run dev          # noutro terminal
 *   npx tsx scripts/seed-tournament.ts
 */
import "dotenv/config";
import { deflateSync } from "node:zlib";

const API = process.env.SEED_API ?? "http://127.0.0.1:3001/api";
const EMAIL = process.env.VITE_DEV_ADMIN_EMAIL;
const PASSWORD = process.env.VITE_DEV_ADMIN_PASSWORD;

if (!EMAIL || !PASSWORD) throw new Error("Defina VITE_DEV_ADMIN_EMAIL e VITE_DEV_ADMIN_PASSWORD no .env.");

let cookie = "";

async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(cookie && { cookie }) },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });

  const setCookie = response.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];

  if (!response.ok) throw new Error(`${method} ${path} -> ${response.status}: ${await response.text()}`);
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

// --- escudo -----------------------------------------------------------------

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer: Buffer): number {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(tag: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(tag, "ascii"), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, checksum]);
}

/**
 * Escudo: um disco da cor do clube sobre fundo transparente, escrito à mão
 * em PNG para o seed não depender de arquivo de imagem no repositório.
 */
function discPng(hex: string, size = 128): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const radius = size / 2;
  const rows: Buffer[] = [];

  for (let y = 0; y < size; y += 1) {
    const row = Buffer.alloc(1 + size * 4); // filtro + RGBA
    for (let x = 0; x < size; x += 1) {
      const dx = x - radius + 0.5;
      const dy = y - radius + 0.5;
      const inside = dx * dx + dy * dy <= (radius - 2) * (radius - 2);
      const at = 1 + x * 4;
      row[at] = r;
      row[at + 1] = g;
      row[at + 2] = b;
      row[at + 3] = inside ? 255 : 0;
    }
    rows.push(row);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bits por canal
  ihdr[9] = 6; // RGBA
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(Buffer.concat(rows), { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString("base64")}`;
}

// --- dados do torneio -------------------------------------------------------

const CLUBS = [
  { name: "Grêmio da Vila", shortName: "GVI", primaryColor: "#2f6b3c", secondaryColor: "#f7f8f2" },
  { name: "Unidos do Bairro", shortName: "UDB", primaryColor: "#2e6f8e", secondaryColor: "#ffb23e" },
  { name: "Juventude FC", shortName: "JUV", primaryColor: "#e8b33d", secondaryColor: "#13241c" },
  { name: "Real Periferia", shortName: "RPE", primaryColor: "#b5432a", secondaryColor: "#f7f8f2" },
];

const TEAM_COLORS = ["branco", "azul", "amarelo", "preto"] as const;

interface PlayerDto {
  name: string;
  stars: 1 | 2 | 3 | 4 | 5;
  preferredPosition?: "line" | "goalkeeper";
}

const players = await call<Record<string, PlayerDto>>("/auth/login", "POST", { email: EMAIL, password: PASSWORD }).then(
  () => call<Record<string, PlayerDto>>("/players")
);

const pool = Object.entries(players)
  .filter(([, player]) => player.preferredPosition !== "goalkeeper")
  .slice(0, 20);

if (pool.length < 20) throw new Error(`Precisa de 20 jogadores de linha no banco; há ${pool.length}.`);

console.log("1/6 criando clubes com escudo...");
const clubs = [];
for (const club of CLUBS) {
  clubs.push(await call<{ id: string; name: string }>("/clubs", "POST", { ...club, crest: discPng(club.primaryColor) }));
}

console.log("2/6 criando o evento...");
const scheduledAt = new Date();
scheduledAt.setDate(scheduledAt.getDate() - 1);
scheduledAt.setHours(19, 0, 0, 0);

const event = await call<{ id: string }>("/events", "POST", {
  title: "Copa de Verão 2026",
  eventType: "tournament",
  scheduledAt: scheduledAt.toISOString(),
  description: "Quatro clubes, todos contra todos e final entre os dois melhores.",
  formatNotes: "times de 5, 10 min por jogo, final de 20 min",
  lineLimit: 20,
});
await call(`/events/${event.id}/status`, "PATCH", { status: "signups_open" });
await call(`/events/${event.id}/status`, "PATCH", { status: "in_progress" });

console.log("3/6 salvando o sorteio com os times vinculados aos clubes...");
const draw = await call<{ drawEventId: string; teams: { id: string; name: string }[] }>("/draws", "POST", {
  title: "Copa de Verão 2026",
  eventId: event.id,
  playersPerTeam: 5,
  useGoalkeepers: false,
  teams: clubs.map((club, index) => ({
    name: club.name,
    color: TEAM_COLORS[index],
    clubId: club.id,
    totalStars: 0,
    players: pool.slice(index * 5, index * 5 + 5).map(([key, player]) => ({
      key,
      name: player.name,
      stars: player.stars,
      preferredPosition: "line" as const,
      isGoalkeeper: false,
    })),
  })),
});

const teamIds = draw.teams.map((team) => team.id);
const squadOf = new Map(draw.teams.map((team, index) => [team.id, pool.slice(index * 5, index * 5 + 5)]));

console.log("4/6 configurando o torneio...");
await call(`/tournaments/${draw.drawEventId}`, "PUT", {
  teamIds,
  legs: "single",
  finalStage: "final",
  groupDurationMinutes: 10,
  finalDurationMinutes: 20,
  goalLimit: 5,
});

const tournament = await call<{ teamIds: string[] }>(`/tournaments/${draw.drawEventId}`);

/** Joga uma partida de ponta a ponta e devolve o id, para ligar ao chaveamento. */
async function play(homeTeamId: string, awayTeamId: string, homeScore: number, awayScore: number, minutes: number) {
  const match = await call<{ id: string }>("/matches", "POST", {
    drawEventId: draw.drawEventId,
    homeTeamId,
    awayTeamId,
    durationMinutes: minutes,
    goalLimit: 5,
  });
  await call(`/matches/${match.id}/start`, "POST");

  for (const [teamId, score] of [[homeTeamId, homeScore], [awayTeamId, awayScore]] as const) {
    const squad = squadOf.get(teamId) ?? [];
    for (let i = 0; i < score; i += 1) {
      const scorer = squad[i % squad.length];
      const assistant = squad[(i + 2) % squad.length];
      await call(`/matches/${match.id}/goals`, "POST", {
        teamId,
        playerKey: scorer[0],
        // Nem todo gol tem assistência: o terceiro de cada time sai sem.
        assistPlayerKey: i % 3 === 2 ? null : assistant[0],
        minute: 2 + i * 3,
      });
    }
  }

  await call(`/matches/${match.id}/finish`, "POST", { finishReason: "time" });
  return match.id;
}

console.log("5/6 jogando a fase de grupos...");
// Mesma ordem do circle method para 4 times, com placares que geram uma
// classificação sem empate no topo.
const [a, b, c, d] = teamIds;
const GROUP: [string, string, number, number][] = [
  [a, d, 3, 1],
  [b, c, 2, 2],
  [d, c, 1, 4],
  [a, b, 2, 0],
  [c, a, 1, 3],
  [d, b, 0, 2],
];

const links: { fixtureId: string; matchId: string }[] = [];
for (const [index, [home, away, homeScore, awayScore]] of GROUP.entries()) {
  const round = Math.floor(index / 2) + 1;
  const slot = (index % 2) + 1;
  links.push({ fixtureId: `g-${round}-${slot}`, matchId: await play(home, away, homeScore, awayScore, 10) });
}

console.log("6/6 jogando a final...");
// Campeão por pontos: a venceu três; c venceu uma e empatou uma.
const finalMatchId = await play(a, c, 2, 1, 20);
links.push({ fixtureId: "final", matchId: finalMatchId });

for (const link of links) {
  await call(`/tournaments/${draw.drawEventId}/fixtures`, "POST", link);
}

await call(`/events/${event.id}/status`, "PATCH", { status: "finished" });

console.log("\npronto.");
console.log(`  evento     ${event.id}`);
console.log(`  sorteio    ${draw.drawEventId}`);
console.log(`  resultados /resultados/${draw.drawEventId}`);
console.log(`  convite    /evento/${event.id}`);
console.log(`  times      ${tournament.teamIds.length} · clubes ${clubs.map((club) => club.name).join(", ")}`);

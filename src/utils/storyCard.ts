const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1920;

const COLORS = {
  bgTop: "#0f2017",
  bgBottom: "#07130e",
  glow: "rgb(183 230 106 / 16%)",
  kickerBg: "rgb(183 230 106 / 12%)",
  kickerText: "#c9f180",
  title: "#f4f7f3",
  subtitle: "#b4c2b7",
  footer: "#8da295",
  line: "rgb(183 230 106 / 6%)",
};

interface StoryCardContent {
  kicker: string;
  emoji: string;
  title: string;
  subtitle: string;
  footerLabel: string;
}

function wrapCenteredText(ctx: CanvasRenderingContext2D, text: string, centerX: number, startY: number, maxWidth: number, lineHeight: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  words.forEach((word) => {
    const attempt = current ? `${current} ${word}` : word;
    if (ctx.measureText(attempt).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = attempt;
    }
  });
  if (current) lines.push(current);

  lines.forEach((line, index) => {
    ctx.fillText(line, centerX, startY + index * lineHeight);
  });

  return startY + lines.length * lineHeight;
}

function drawStoryCard(canvas: HTMLCanvasElement, content: StoryCardContent) {
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const centerX = CARD_WIDTH / 2;

  const bg = ctx.createLinearGradient(0, 0, 0, CARD_HEIGHT);
  bg.addColorStop(0, COLORS.bgTop);
  bg.addColorStop(1, COLORS.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const glow = ctx.createRadialGradient(centerX, 420, 0, centerX, 420, 620);
  glow.addColorStop(0, COLORS.glow);
  glow.addColorStop(1, "rgb(183 230 106 / 0%)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 2;
  for (let y = 240; y < CARD_HEIGHT; y += 112) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CARD_WIDTH, y);
    ctx.stroke();
  }

  ctx.textAlign = "center";

  ctx.font = "260px 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
  ctx.fillStyle = COLORS.title;
  ctx.fillText(content.emoji, centerX, 560);

  ctx.font = "700 34px system-ui, -apple-system, 'Segoe UI', sans-serif";
  const kickerWidth = ctx.measureText(content.kicker.toUpperCase()).width + 80;
  ctx.fillStyle = COLORS.kickerBg;
  const kickerY = 660;
  roundRect(ctx, centerX - kickerWidth / 2, kickerY, kickerWidth, 76, 38);
  ctx.fill();
  ctx.fillStyle = COLORS.kickerText;
  ctx.fillText(content.kicker.toUpperCase(), centerX, kickerY + 50);

  ctx.font = "900 92px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.title;
  const afterTitleY = wrapCenteredText(ctx, content.title, centerX, 880, 920, 104);

  ctx.font = "44px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.subtitle;
  ctx.fillText(content.subtitle, centerX, afterTitleY + 70);

  ctx.font = "700 32px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.kickerText;
  ctx.fillText("⚽ SORTEIO DA PELADA", centerX, CARD_HEIGHT - 140);

  ctx.font = "36px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.footer;
  ctx.fillText(content.footerLabel, centerX, CARD_HEIGHT - 80);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

export function drawChampionCard(
  canvas: HTMLCanvasElement,
  { teamName, wins, draws, losses, drawTitle }: { teamName: string; wins: number; draws: number; losses: number; drawTitle: string }
) {
  drawStoryCard(canvas, {
    kicker: "Campeão do dia",
    emoji: "🏆",
    title: teamName,
    subtitle: `${wins} vitória${wins === 1 ? "" : "s"} · ${draws} empate${draws === 1 ? "" : "s"} · ${losses} derrota${losses === 1 ? "" : "s"}`,
    footerLabel: drawTitle,
  });
}

export function drawTopScorerCard(
  canvas: HTMLCanvasElement,
  { playerName, goals, drawTitle }: { playerName: string; goals: number; drawTitle: string }
) {
  drawStoryCard(canvas, {
    kicker: "Artilheiro do dia",
    emoji: "⚽",
    title: playerName,
    subtitle: `${goals} gol${goals === 1 ? "" : "s"} na pelada`,
    footerLabel: drawTitle,
  });
}

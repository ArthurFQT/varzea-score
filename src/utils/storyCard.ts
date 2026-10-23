const CARD_WIDTH = 640;
const CARD_HEIGHT = 900;
const SCALE = 2;

const CARD_X = 40;
const CARD_Y = 60;
const CARD_W = 560;
const CARD_H = 760;
const CARD_RADIUS = 32;

type StoryIcon = "star" | "ball";

interface StoryCardContent {
  icon: StoryIcon;
  kicker: string;
  title: string;
  subtitle: string;
  footerLabel: string;
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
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

function polygonPoints(cx: number, cy: number, radius: number, sides: number, rotation = -Math.PI / 2) {
  return Array.from({ length: sides }, (_, i) => {
    const angle = rotation + (i * 2 * Math.PI) / sides;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)] as const;
  });
}

function drawStarIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, outerRadius: number, color: string) {
  const innerRadius = outerRadius * 0.42;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawBallIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string) {
  ctx.lineWidth = Math.max(2, radius * 0.1);
  ctx.strokeStyle = color;

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  const pentagon = polygonPoints(cx, cy, radius * 0.34, 5);
  ctx.beginPath();
  pentagon.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.lineCap = "round";
  pentagon.forEach(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const len = Math.hypot(dx, dy);
    const ex = cx + (dx / len) * radius * 0.94;
    const ey = cy + (dy / len) * radius * 0.94;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  });
}

function drawMedallion(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, icon: StoryIcon) {
  const gradient = ctx.createLinearGradient(cx, cy - radius, cx, cy + radius);
  gradient.addColorStop(0, "#c9f180");
  gradient.addColorStop(1, "#8caf48");
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();

  const iconColor = "#07130e";
  if (icon === "star") drawStarIcon(ctx, cx, cy, radius * 0.56, iconColor);
  else drawBallIcon(ctx, cx, cy, radius * 0.6, iconColor);
}

function drawStoryCard(canvas: HTMLCanvasElement, content: StoryCardContent) {
  canvas.width = CARD_WIDTH * SCALE;
  canvas.height = CARD_HEIGHT * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(SCALE, SCALE);

  const centerX = CARD_WIDTH / 2;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 18;
  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, CARD_RADIUS);
  const bg = ctx.createLinearGradient(0, CARD_Y, 0, CARD_Y + CARD_H);
  bg.addColorStop(0, "rgba(36, 58, 37, 0.92)");
  bg.addColorStop(0.2, "rgba(7, 19, 14, 0.9)");
  bg.addColorStop(1, "rgba(7, 19, 14, 0.9)");
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, CARD_RADIUS);
  ctx.strokeStyle = "rgba(183, 230, 106, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, CARD_RADIUS);
  ctx.clip();
  ctx.strokeStyle = "rgba(183, 230, 106, 0.05)";
  ctx.lineWidth = 1;
  for (let y = CARD_Y + 40; y < CARD_Y + CARD_H; y += 56) {
    ctx.beginPath();
    ctx.moveTo(CARD_X, y);
    ctx.lineTo(CARD_X + CARD_W, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.textAlign = "center";

  const medallionCy = CARD_Y + 96;
  drawMedallion(ctx, centerX, medallionCy, 62, content.icon);

  ctx.font = "700 20px system-ui, -apple-system, 'Segoe UI', sans-serif";
  const kickerText = content.kicker.toUpperCase();
  const kickerWidth = ctx.measureText(kickerText).width + 48;
  const kickerY = medallionCy + 86;
  roundRectPath(ctx, centerX - kickerWidth / 2, kickerY, kickerWidth, 44, 22);
  ctx.fillStyle = "rgba(183, 230, 106, 0.14)";
  ctx.fill();
  ctx.fillStyle = "#c9f180";
  ctx.fillText(kickerText, centerX, kickerY + 29);

  ctx.font = "800 52px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#f4f7f3";
  const titleStartY = kickerY + 96;
  const afterTitleY = wrapCenteredText(ctx, content.title, centerX, titleStartY, CARD_W - 96, 58);

  const dividerY = afterTitleY + 28;
  ctx.strokeStyle = "rgba(183, 230, 106, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - 60, dividerY);
  ctx.lineTo(centerX + 60, dividerY);
  ctx.stroke();

  ctx.font = "26px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#b4c2b7";
  ctx.fillText(content.subtitle, centerX, dividerY + 44);

  ctx.textAlign = "right";
  ctx.font = "700 15px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#8caf48";
  ctx.fillText("SORTEIO DA PELADA", CARD_X + CARD_W - 28, CARD_Y + CARD_H - 44);
  ctx.font = "13px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "rgba(141, 162, 149, 0.75)";
  ctx.fillText(content.footerLabel, CARD_X + CARD_W - 28, CARD_Y + CARD_H - 24);
}

export function drawChampionCard(
  canvas: HTMLCanvasElement,
  { teamName, wins, draws, losses, drawTitle }: { teamName: string; wins: number; draws: number; losses: number; drawTitle: string }
) {
  drawStoryCard(canvas, {
    icon: "star",
    kicker: "Campeão do dia",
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
    icon: "ball",
    kicker: "Artilheiro do dia",
    title: playerName,
    subtitle: `${goals} gol${goals === 1 ? "" : "s"} na pelada`,
    footerLabel: drawTitle,
  });
}

const CARD_WIDTH = 640;
const CARD_HEIGHT = 900;
const SCALE = 2;

const CARD_X = 40;
const CARD_Y = 60;
const CARD_W = 560;
const CARD_H = 760;
const CARD_RADIUS = 32;
const TAG_HEIGHT = 56;
const PAD = 36;

const CONTENT_LEFT = CARD_X + PAD;
const CONTENT_RIGHT = CARD_X + CARD_W - PAD;
const CONTENT_WIDTH = CONTENT_RIGHT - CONTENT_LEFT;

const FONT = "'Archivo', system-ui, -apple-system, 'Segoe UI', sans-serif";

/** Mirrors the design tokens in src/index.css (dark palette) — canvas can't read CSS vars, so kept in sync here. */
const PALETTE = {
  cardTop: "rgba(18, 30, 52, 0.94)",
  cardBottom: "rgba(11, 20, 36, 0.94)",
  border: "rgba(67, 181, 102, 0.28)",
  gridLine: "rgba(67, 181, 102, 0.045)",
  brandBorder: "rgba(67, 181, 102, 0.18)",
  brandBorderStrong: "rgba(67, 181, 102, 0.2)",
  brandBorderFaint: "rgba(67, 181, 102, 0.1)",
  ink: "#f2f4f2",
  inkSoft: "#8c9bb8",
  inkSoftFaint: "rgba(140, 155, 184, 0.75)",
  brand: "#43b566",
  brandInk: "#0b1424",
  info: "#5fb4d9",
  accent: "#ffb23e",
};

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  align: "left" | "center" = "left"
) {
  ctx.textAlign = align;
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
    ctx.fillText(line, x, startY + index * lineHeight);
  });

  return startY + lines.length * lineHeight;
}

function initCanvas(canvas: HTMLCanvasElement) {
  canvas.width = CARD_WIDTH * SCALE;
  canvas.height = CARD_HEIGHT * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(SCALE, SCALE);
  return ctx;
}

function drawCardShell(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 18;
  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, CARD_RADIUS);
  const bg = ctx.createLinearGradient(0, CARD_Y, 0, CARD_Y + CARD_H);
  bg.addColorStop(0, PALETTE.cardTop);
  bg.addColorStop(1, PALETTE.cardBottom);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, CARD_RADIUS);
  ctx.strokeStyle = PALETTE.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, CARD_RADIUS);
  ctx.clip();
  ctx.strokeStyle = PALETTE.gridLine;
  ctx.lineWidth = 1;
  for (let y = CARD_Y + 40; y < CARD_Y + CARD_H; y += 56) {
    ctx.beginPath();
    ctx.moveTo(CARD_X, y);
    ctx.lineTo(CARD_X + CARD_W, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAccentTag(ctx: CanvasRenderingContext2D, label: string, accentColor: string, textColor = PALETTE.brandInk) {
  ctx.save();
  roundRectPath(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, CARD_RADIUS);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(CARD_X, CARD_Y);
  ctx.lineTo(CARD_X + CARD_W, CARD_Y);
  ctx.lineTo(CARD_X + CARD_W - 56, CARD_Y + TAG_HEIGHT);
  ctx.lineTo(CARD_X, CARD_Y + TAG_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = accentColor;
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "left";
  ctx.font = `800 20px ${FONT}`;
  ctx.fillStyle = textColor;
  ctx.fillText(label.toUpperCase(), CONTENT_LEFT, CARD_Y + TAG_HEIGHT / 2 + 7);

  return CARD_Y + TAG_HEIGHT;
}

function drawFooter(ctx: CanvasRenderingContext2D, footerLabel: string) {
  ctx.textAlign = "right";
  ctx.font = `700 15px ${FONT}`;
  ctx.fillStyle = PALETTE.brand;
  ctx.fillText("VARZEASCORE", CONTENT_RIGHT, CARD_Y + CARD_H - 44);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = PALETTE.inkSoftFaint;
  ctx.fillText(footerLabel, CONTENT_RIGHT, CARD_Y + CARD_H - 24);
}

interface StatSegment {
  value: number;
  label: string;
}

function drawStatSegments(ctx: CanvasRenderingContext2D, segments: StatSegment[], top: number) {
  const gap = 16;
  const n = segments.length;
  const blockWidth = (CONTENT_WIDTH - gap * (n - 1)) / n;
  const blockHeight = 104;

  segments.forEach((segment, i) => {
    const x = CONTENT_LEFT + i * (blockWidth + gap);
    roundRectPath(ctx, x, top, blockWidth, blockHeight, 14);
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.fill();
    ctx.strokeStyle = PALETTE.brandBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cx = x + blockWidth / 2;
    ctx.textAlign = "center";
    ctx.font = `900 44px ${FONT}`;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(String(segment.value), cx, top + 56);
    ctx.font = `700 14px ${FONT}`;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(segment.label.toUpperCase(), cx, top + 84);
  });

  return top + blockHeight;
}

function drawStatCard(
  canvas: HTMLCanvasElement,
  { tagLabel, title, segments, footerLabel, accentColor }: { tagLabel: string; title: string; segments: StatSegment[]; footerLabel: string; accentColor: string }
) {
  const ctx = initCanvas(canvas);
  if (!ctx) return;

  drawCardShell(ctx);
  const afterTag = drawAccentTag(ctx, tagLabel, accentColor);

  ctx.font = `900 50px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  const afterTitle = wrapText(ctx, title, CONTENT_LEFT, afterTag + 76, CONTENT_WIDTH, 56, "left");

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(CONTENT_LEFT, afterTitle + 14);
  ctx.lineTo(CONTENT_LEFT + 64, afterTitle + 14);
  ctx.stroke();

  drawStatSegments(ctx, segments, afterTitle + 46);
  drawFooter(ctx, footerLabel);
}

function drawScoreboardCard(
  canvas: HTMLCanvasElement,
  {
    homeTeamName,
    awayTeamName,
    homeScore,
    awayScore,
    tagLabel,
    footerLabel,
  }: { homeTeamName: string; awayTeamName: string; homeScore: number; awayScore: number; tagLabel: string; footerLabel: string }
) {
  const ctx = initCanvas(canvas);
  if (!ctx) return;

  drawCardShell(ctx);
  const afterTag = drawAccentTag(ctx, tagLabel, PALETTE.brand);
  const centerX = CARD_WIDTH / 2;

  ctx.font = `800 30px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  const homeNameY = afterTag + 56;
  wrapText(ctx, homeTeamName, CONTENT_LEFT, homeNameY, CONTENT_WIDTH, 36, "left");

  const dividerY1 = homeNameY + 24;
  ctx.strokeStyle = PALETTE.brandBorderStrong;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CONTENT_LEFT, dividerY1);
  ctx.lineTo(CONTENT_RIGHT, dividerY1);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.font = `900 110px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  const scoreHomeY = dividerY1 + 110;
  ctx.fillText(String(homeScore), centerX, scoreHomeY);

  ctx.font = `700 36px ${FONT}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText("×", centerX, scoreHomeY + 50);

  ctx.font = `900 110px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  const scoreAwayY = scoreHomeY + 160;
  ctx.fillText(String(awayScore), centerX, scoreAwayY);

  const dividerY2 = scoreAwayY + 30;
  ctx.strokeStyle = PALETTE.brandBorderStrong;
  ctx.beginPath();
  ctx.moveTo(CONTENT_LEFT, dividerY2);
  ctx.lineTo(CONTENT_RIGHT, dividerY2);
  ctx.stroke();

  ctx.font = `800 30px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  wrapText(ctx, awayTeamName, CONTENT_LEFT, dividerY2 + 44, CONTENT_WIDTH, 36, "left");

  drawFooter(ctx, footerLabel);
}

interface StandingRow {
  name: string;
  wins: number;
  colorHex: string;
}

function drawTableCard(canvas: HTMLCanvasElement, { rows, footerLabel }: { rows: StandingRow[]; footerLabel: string }) {
  const ctx = initCanvas(canvas);
  if (!ctx) return;

  drawCardShell(ctx);
  const afterTag = drawAccentTag(ctx, "Classificação do dia", PALETTE.brand);

  const top = afterTag + 70;
  const rowHeight = 64;
  const visibleRows = rows.slice(0, 6);

  visibleRows.forEach((row, index) => {
    const rowY = top + index * rowHeight;

    ctx.textAlign = "left";
    ctx.font = `900 22px ${FONT}`;
    ctx.fillStyle = index === 0 ? PALETTE.brand : PALETTE.inkSoft;
    ctx.fillText(`${index + 1}º`, CONTENT_LEFT, rowY);

    ctx.beginPath();
    ctx.arc(CONTENT_LEFT + 54, rowY - 7, 6, 0, Math.PI * 2);
    ctx.fillStyle = row.colorHex;
    ctx.fill();

    ctx.font = `700 24px ${FONT}`;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(row.name, CONTENT_LEFT + 72, rowY);

    ctx.textAlign = "right";
    ctx.font = `900 24px ${FONT}`;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(String(row.wins), CONTENT_RIGHT, rowY);

    if (index < visibleRows.length - 1) {
      ctx.strokeStyle = PALETTE.brandBorderFaint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(CONTENT_LEFT, rowY + 20);
      ctx.lineTo(CONTENT_RIGHT, rowY + 20);
      ctx.stroke();
    }
  });

  drawFooter(ctx, footerLabel);
}

export function drawChampionCard(
  canvas: HTMLCanvasElement,
  { teamName, wins, draws, losses, drawTitle }: { teamName: string; wins: number; draws: number; losses: number; drawTitle: string }
) {
  drawStatCard(canvas, {
    tagLabel: "Campeão do dia",
    title: teamName,
    segments: [
      { value: wins, label: "Vitórias" },
      { value: draws, label: "Empates" },
      { value: losses, label: "Derrotas" },
    ],
    footerLabel: drawTitle,
    accentColor: PALETTE.brand,
  });
}

export function drawTopScorerCard(canvas: HTMLCanvasElement, { playerName, goals, drawTitle }: { playerName: string; goals: number; drawTitle: string }) {
  drawStatCard(canvas, {
    tagLabel: "Artilheiro do dia",
    title: playerName,
    segments: [{ value: goals, label: goals === 1 ? "Gol" : "Gols" }],
    footerLabel: drawTitle,
    accentColor: PALETTE.info,
  });
}

export function drawTopAssistCard(canvas: HTMLCanvasElement, { playerName, assists, drawTitle }: { playerName: string; assists: number; drawTitle: string }) {
  drawStatCard(canvas, {
    tagLabel: "Assistências do dia",
    title: playerName,
    segments: [{ value: assists, label: assists === 1 ? "Assistência" : "Assistências" }],
    footerLabel: drawTitle,
    accentColor: PALETTE.accent,
  });
}

export function drawMatchScoreCard(
  canvas: HTMLCanvasElement,
  {
    homeTeamName,
    awayTeamName,
    homeScore,
    awayScore,
    finished,
    drawTitle,
  }: { homeTeamName: string; awayTeamName: string; homeScore: number; awayScore: number; finished: boolean; drawTitle: string }
) {
  drawScoreboardCard(canvas, {
    homeTeamName,
    awayTeamName,
    homeScore,
    awayScore,
    tagLabel: finished ? "Placar final" : "Ao vivo",
    footerLabel: drawTitle,
  });
}

export function drawStandingsCard(canvas: HTMLCanvasElement, { rows, drawTitle }: { rows: StandingRow[]; drawTitle: string }) {
  drawTableCard(canvas, { rows, footerLabel: drawTitle });
}

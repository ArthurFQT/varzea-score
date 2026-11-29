/**
 * Cards de divulgação desenhados em canvas.
 *
 * Dois formatos, que são os que o Instagram aceita sem recortar: `story`
 * (1080×1920, 9:16) e `feed` (1080×1350, 4:5). O desenho é feito num sistema
 * de coordenadas lógico de 540 de largura e multiplicado por SCALE na
 * exportação, para o texto sair nítido em tela de retina.
 */
export type CardFormat = "story" | "feed";

const SCALE = 2;

interface Layout {
  width: number;
  height: number;
  cardX: number;
  cardY: number;
  cardW: number;
  cardH: number;
  radius: number;
  tagHeight: number;
  contentLeft: number;
  contentRight: number;
  contentWidth: number;
  /** Respiro vertical, maior no story, que tem altura sobrando. */
  roomy: boolean;
}

const LOGICAL_WIDTH = 540;

function layoutFor(format: CardFormat): Layout {
  const height = format === "story" ? 960 : 675;
  const cardX = 34;
  const cardY = format === "story" ? 90 : 40;
  const cardW = LOGICAL_WIDTH - cardX * 2;
  const cardH = height - cardY * 2;
  const pad = 34;

  return {
    width: LOGICAL_WIDTH,
    height,
    cardX,
    cardY,
    cardW,
    cardH,
    radius: 30,
    tagHeight: 52,
    contentLeft: cardX + pad,
    contentRight: cardX + cardW - pad,
    contentWidth: cardW - pad * 2,
    roomy: format === "story",
  };
}

const FONT = "'Archivo', system-ui, -apple-system, 'Segoe UI', sans-serif";

/** Espelha os tokens de src/index.css (paleta escura) — canvas não lê variável CSS. */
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
  silver: "#c9d1dc",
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
  align: CanvasTextAlign
) {
  ctx.textAlign = align;
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const attempt = current ? `${current} ${word}` : word;
    if (ctx.measureText(attempt).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = attempt;
    }
  }
  if (current) lines.push(current);

  lines.forEach((line, index) => {
    ctx.fillText(line, x, startY + index * lineHeight);
  });

  return startY + (lines.length - 1) * lineHeight;
}

/** Quantas linhas `wrapText` vai produzir, sem desenhar nada. */
function countLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): number {
  let lines = 1;
  let current = "";
  for (const word of text.split(" ")) {
    const attempt = current ? `${current} ${word}` : word;
    if (ctx.measureText(attempt).width > maxWidth && current) {
      lines += 1;
      current = word;
    } else {
      current = attempt;
    }
  }
  return lines;
}

function initCanvas(canvas: HTMLCanvasElement, layout: Layout) {
  canvas.width = layout.width * SCALE;
  canvas.height = layout.height * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(SCALE, SCALE);
  return ctx;
}

function drawCardShell(ctx: CanvasRenderingContext2D, l: Layout) {
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 18;
  roundRectPath(ctx, l.cardX, l.cardY, l.cardW, l.cardH, l.radius);
  const bg = ctx.createLinearGradient(0, l.cardY, 0, l.cardY + l.cardH);
  bg.addColorStop(0, PALETTE.cardTop);
  bg.addColorStop(1, PALETTE.cardBottom);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, l.cardX, l.cardY, l.cardW, l.cardH, l.radius);
  ctx.strokeStyle = PALETTE.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, l.cardX, l.cardY, l.cardW, l.cardH, l.radius);
  ctx.clip();
  ctx.strokeStyle = PALETTE.gridLine;
  ctx.lineWidth = 1;
  for (let y = l.cardY + 40; y < l.cardY + l.cardH; y += 56) {
    ctx.beginPath();
    ctx.moveTo(l.cardX, y);
    ctx.lineTo(l.cardX + l.cardW, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAccentTag(ctx: CanvasRenderingContext2D, l: Layout, label: string, accentColor: string, textColor = PALETTE.brandInk) {
  ctx.save();
  roundRectPath(ctx, l.cardX, l.cardY, l.cardW, l.cardH, l.radius);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(l.cardX, l.cardY);
  ctx.lineTo(l.cardX + l.cardW, l.cardY);
  ctx.lineTo(l.cardX + l.cardW - 52, l.cardY + l.tagHeight);
  ctx.lineTo(l.cardX, l.cardY + l.tagHeight);
  ctx.closePath();
  ctx.fillStyle = accentColor;
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "left";
  ctx.font = `800 19px ${FONT}`;
  ctx.fillStyle = textColor;
  ctx.fillText(label.toUpperCase(), l.contentLeft, l.cardY + l.tagHeight / 2 + 7);

  return l.cardY + l.tagHeight;
}

function drawFooter(ctx: CanvasRenderingContext2D, l: Layout, footerLabel: string) {
  ctx.textAlign = "right";
  ctx.font = `700 15px ${FONT}`;
  ctx.fillStyle = PALETTE.brand;
  ctx.fillText("VARZEASCORE", l.contentRight, l.cardY + l.cardH - 42);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = PALETTE.inkSoftFaint;
  wrapText(ctx, footerLabel, l.contentRight, l.cardY + l.cardH - 22, l.contentWidth, 16, "right");
}

/**
 * Carrega o escudo. Falha silenciosa de propósito: card sem escudo continua
 * sendo um card, enquanto um erro aqui impediria a divulgação inteira.
 */
function loadCrest(crest: string | null | undefined): Promise<HTMLImageElement | null> {
  if (!crest) return Promise.resolve(null);
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = crest;
  });
}

/** Desenha o escudo recortado em círculo, com aro na cor do clube. */
function drawCrest(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement | null,
  cx: number,
  cy: number,
  size: number,
  ringColor: string
) {
  const radius = size / 2;
  if (image) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(image, cx - radius, cy - radius, size, size);
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 3;
  ctx.stroke();
}

interface StatSegment {
  value: number;
  label: string;
}

function drawStatSegments(ctx: CanvasRenderingContext2D, l: Layout, segments: StatSegment[], top: number) {
  const gap = 14;
  const n = segments.length;
  const blockWidth = (l.contentWidth - gap * (n - 1)) / n;
  const blockHeight = 100;

  segments.forEach((segment, i) => {
    const x = l.contentLeft + i * (blockWidth + gap);
    roundRectPath(ctx, x, top, blockWidth, blockHeight, 14);
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.fill();
    ctx.strokeStyle = PALETTE.brandBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cx = x + blockWidth / 2;
    ctx.textAlign = "center";
    ctx.font = `900 42px ${FONT}`;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(String(segment.value), cx, top + 54);
    ctx.font = `700 13px ${FONT}`;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(segment.label.toUpperCase(), cx, top + 80);
  });

  return top + blockHeight;
}

export interface CardOptions {
  format?: CardFormat;
  /** Data URI do escudo; ausente desenha o aro vazio. */
  crest?: string | null;
  accentOverride?: string | null;
}

async function drawStatCard(
  canvas: HTMLCanvasElement,
  {
    tagLabel,
    title,
    segments,
    footerLabel,
    accentColor,
    format = "story",
    crest,
  }: { tagLabel: string; title: string; segments: StatSegment[]; footerLabel: string; accentColor: string } & CardOptions
) {
  const l = layoutFor(format);
  const ctx = initCanvas(canvas, l);
  if (!ctx) return;

  const image = await loadCrest(crest);

  drawCardShell(ctx, l);
  const afterTag = drawAccentTag(ctx, l, tagLabel, accentColor);

  const crestSize = crest === undefined ? 0 : l.roomy ? 132 : 96;
  const crestGap = crest === undefined ? 0 : l.roomy ? 44 : 28;
  const titleSize = l.roomy ? 52 : 44;
  const lineHeight = l.roomy ? 56 : 48;

  // Quantas linhas o nome vai ocupar, para centralizar o bloco em vez de
  // empurrá-lo para o topo e deixar meio card vazio — o que no 9:16 é muito.
  ctx.font = `900 ${titleSize}px ${FONT}`;
  const titleLines = countLines(ctx, title, l.contentWidth);
  const blockHeight = crestSize + crestGap + lineHeight * titleLines + 22 + (l.roomy ? 56 : 46) + 100;

  const areaTop = afterTag;
  const areaBottom = l.cardY + l.cardH - 76;
  let cursor = Math.max(areaTop + 40, areaTop + (areaBottom - areaTop - blockHeight) / 2);

  if (crest !== undefined) {
    drawCrest(ctx, image, l.width / 2, cursor + crestSize / 2, crestSize, accentColor);
    cursor += crestSize + crestGap;
  }
  cursor += titleSize * 0.78; // baseline da primeira linha

  ctx.font = `900 ${titleSize}px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  const afterTitle = wrapText(ctx, title, l.width / 2, cursor, l.contentWidth, lineHeight, "center");

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(l.width / 2 - 32, afterTitle + 22);
  ctx.lineTo(l.width / 2 + 32, afterTitle + 22);
  ctx.stroke();

  drawStatSegments(ctx, l, segments, afterTitle + (l.roomy ? 56 : 46));
  drawFooter(ctx, l, footerLabel);
}

async function drawScoreboardCard(
  canvas: HTMLCanvasElement,
  {
    homeTeamName,
    awayTeamName,
    homeScore,
    awayScore,
    tagLabel,
    footerLabel,
    format = "story",
    homeCrest,
    awayCrest,
  }: {
    homeTeamName: string;
    awayTeamName: string;
    homeScore: number;
    awayScore: number;
    tagLabel: string;
    footerLabel: string;
    format?: CardFormat;
    homeCrest?: string | null;
    awayCrest?: string | null;
  }
) {
  const l = layoutFor(format);
  const ctx = initCanvas(canvas, l);
  if (!ctx) return;

  const [homeImage, awayImage] = await Promise.all([loadCrest(homeCrest), loadCrest(awayCrest)]);

  drawCardShell(ctx, l);
  const afterTag = drawAccentTag(ctx, l, tagLabel, PALETTE.brand);

  const crestSize = l.roomy ? 96 : 72;
  const columnOffset = l.contentWidth / 4;
  const leftX = l.width / 2 - columnOffset;
  const rightX = l.width / 2 + columnOffset;
  const crestY = afterTag + (l.roomy ? 90 : 62);

  drawCrest(ctx, homeImage, leftX, crestY, crestSize, PALETTE.brandBorderStrong);
  drawCrest(ctx, awayImage, rightX, crestY, crestSize, PALETTE.brandBorderStrong);

  const nameY = crestY + crestSize / 2 + (l.roomy ? 36 : 28);
  ctx.font = `800 ${l.roomy ? 24 : 20}px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  wrapText(ctx, homeTeamName, leftX, nameY, columnOffset * 1.7, 26, "center");
  wrapText(ctx, awayTeamName, rightX, nameY, columnOffset * 1.7, 26, "center");

  // O placar é o herói do card: fica no maior corpo de toda a peça.
  const scoreY = nameY + (l.roomy ? 150 : 108);
  ctx.textAlign = "center";
  ctx.font = `900 ${l.roomy ? 130 : 96}px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(String(homeScore), leftX, scoreY);
  ctx.fillText(String(awayScore), rightX, scoreY);

  ctx.font = `700 ${l.roomy ? 44 : 34}px ${FONT}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText("×", l.width / 2, scoreY - (l.roomy ? 34 : 24));

  const dividerY = scoreY + (l.roomy ? 44 : 32);
  ctx.strokeStyle = PALETTE.brandBorderStrong;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(l.contentLeft, dividerY);
  ctx.lineTo(l.contentRight, dividerY);
  ctx.stroke();

  // Quem ganhou dito com todas as letras, que é o que a foto precisa carregar.
  if (homeScore !== awayScore) {
    ctx.textAlign = "center";
    ctx.font = `800 ${l.roomy ? 22 : 18}px ${FONT}`;
    ctx.fillStyle = PALETTE.brand;
    ctx.fillText(
      `${(homeScore > awayScore ? homeTeamName : awayTeamName).toUpperCase()} VENCEU`,
      l.width / 2,
      dividerY + (l.roomy ? 44 : 34)
    );
  }

  drawFooter(ctx, l, footerLabel);
}

export interface StandingRow {
  name: string;
  wins: number;
  colorHex: string;
  crest?: string | null;
}

async function drawTableCard(
  canvas: HTMLCanvasElement,
  { rows, footerLabel, format = "story" }: { rows: StandingRow[]; footerLabel: string; format?: CardFormat }
) {
  const l = layoutFor(format);
  const ctx = initCanvas(canvas, l);
  if (!ctx) return;

  const visibleRows = rows.slice(0, format === "story" ? 8 : 6);
  const images = await Promise.all(visibleRows.map((row) => loadCrest(row.crest)));

  drawCardShell(ctx, l);
  const afterTag = drawAccentTag(ctx, l, "Classificação final", PALETTE.brand);

  const top = afterTag + (l.roomy ? 86 : 62);
  const rowHeight = l.roomy ? 72 : 58;

  visibleRows.forEach((row, index) => {
    const rowY = top + index * rowHeight;

    ctx.textAlign = "left";
    ctx.font = `900 22px ${FONT}`;
    ctx.fillStyle = index === 0 ? PALETTE.brand : index === 1 ? PALETTE.silver : PALETTE.inkSoft;
    ctx.fillText(`${index + 1}º`, l.contentLeft, rowY);

    drawCrest(ctx, images[index], l.contentLeft + 58, rowY - 8, 32, row.colorHex);

    ctx.textAlign = "left";
    ctx.font = `700 22px ${FONT}`;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(row.name, l.contentLeft + 84, rowY);

    ctx.textAlign = "right";
    ctx.font = `900 24px ${FONT}`;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(String(row.wins), l.contentRight, rowY);

    if (index < visibleRows.length - 1) {
      ctx.strokeStyle = PALETTE.brandBorderFaint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(l.contentLeft, rowY + rowHeight / 2 - 10);
      ctx.lineTo(l.contentRight, rowY + rowHeight / 2 - 10);
      ctx.stroke();
    }
  });

  drawFooter(ctx, l, footerLabel);
}

export function drawChampionCard(
  canvas: HTMLCanvasElement,
  {
    teamName,
    wins,
    draws,
    losses,
    drawTitle,
    format,
    crest,
  }: { teamName: string; wins: number; draws: number; losses: number; drawTitle: string } & CardOptions
) {
  return drawStatCard(canvas, {
    tagLabel: "Campeão",
    title: teamName,
    segments: [
      { value: wins, label: "Vitórias" },
      { value: draws, label: "Empates" },
      { value: losses, label: "Derrotas" },
    ],
    footerLabel: drawTitle,
    accentColor: PALETTE.brand,
    format,
    crest: crest ?? null,
  });
}

export function drawRunnerUpCard(
  canvas: HTMLCanvasElement,
  {
    teamName,
    wins,
    draws,
    losses,
    drawTitle,
    format,
    crest,
  }: { teamName: string; wins: number; draws: number; losses: number; drawTitle: string } & CardOptions
) {
  return drawStatCard(canvas, {
    tagLabel: "Vice-campeão",
    title: teamName,
    segments: [
      { value: wins, label: "Vitórias" },
      { value: draws, label: "Empates" },
      { value: losses, label: "Derrotas" },
    ],
    footerLabel: drawTitle,
    accentColor: PALETTE.silver,
    format,
    crest: crest ?? null,
  });
}

/**
 * Melhor jogador por participação em gols.
 *
 * Os três blocos mostram gols, assistências e o total — a régua fica à vista
 * no próprio card, para ninguém ter que confiar num número que o app inventou.
 */
export function drawBestPlayerCard(
  canvas: HTMLCanvasElement,
  {
    playerName,
    goals,
    assists,
    drawTitle,
    format,
  }: { playerName: string; goals: number; assists: number; drawTitle: string } & CardOptions
) {
  return drawStatCard(canvas, {
    tagLabel: "Melhor em campo",
    title: playerName,
    segments: [
      { value: goals, label: "Gols" },
      { value: assists, label: "Assist." },
      { value: goals + assists, label: "Participações" },
    ],
    footerLabel: drawTitle,
    accentColor: PALETTE.accent,
    format,
  });
}

/**
 * Resumo do torneio numa peça só: campeão, vice e artilheiro.
 *
 * É o card de fechamento — o que se publica quando acabou, em vez de pedir
 * para o seguidor juntar três imagens para entender o que aconteceu.
 */
export async function drawRecapCard(
  canvas: HTMLCanvasElement,
  {
    championName,
    runnerUpName,
    topScorerName,
    topScorerGoals,
    drawTitle,
    format = "story",
    championCrest,
    runnerUpCrest,
  }: {
    championName: string;
    runnerUpName: string | null;
    topScorerName: string | null;
    topScorerGoals: number;
    drawTitle: string;
    format?: CardFormat;
    championCrest?: string | null;
    runnerUpCrest?: string | null;
  }
) {
  const l = layoutFor(format);
  const ctx = initCanvas(canvas, l);
  if (!ctx) return;

  const [championImage, runnerUpImage] = await Promise.all([loadCrest(championCrest), loadCrest(runnerUpCrest)]);

  drawCardShell(ctx, l);
  const afterTag = drawAccentTag(ctx, l, "Como terminou", PALETTE.brand);

  let cursor = afterTag + (l.roomy ? 70 : 46);
  const crestSize = l.roomy ? 72 : 54;

  const row = (label: string, name: string, image: HTMLImageElement | null, color: string, detail?: string) => {
    drawCrest(ctx, image, l.contentLeft + crestSize / 2, cursor + crestSize / 2, crestSize, color);

    const textLeft = l.contentLeft + crestSize + 18;
    ctx.textAlign = "left";
    ctx.font = `700 13px ${FONT}`;
    ctx.fillStyle = color;
    ctx.fillText(label.toUpperCase(), textLeft, cursor + 18);

    ctx.font = `900 ${l.roomy ? 30 : 25}px ${FONT}`;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(name, textLeft, cursor + (l.roomy ? 50 : 44));

    if (detail) {
      ctx.textAlign = "right";
      ctx.font = `900 ${l.roomy ? 34 : 28}px ${FONT}`;
      ctx.fillStyle = color;
      ctx.fillText(detail, l.contentRight, cursor + (l.roomy ? 46 : 40));
    }

    cursor += crestSize + (l.roomy ? 40 : 26);
  };

  row("Campeão", championName, championImage, PALETTE.brand);
  if (runnerUpName) row("Vice-campeão", runnerUpName, runnerUpImage, PALETTE.silver);
  if (topScorerName) row("Artilheiro", topScorerName, null, PALETTE.info, String(topScorerGoals));

  drawFooter(ctx, l, drawTitle);
}

export function drawTopScorerCard(
  canvas: HTMLCanvasElement,
  { playerName, goals, drawTitle, format }: { playerName: string; goals: number; drawTitle: string } & CardOptions
) {
  return drawStatCard(canvas, {
    tagLabel: "Artilheiro",
    title: playerName,
    segments: [{ value: goals, label: goals === 1 ? "Gol" : "Gols" }],
    footerLabel: drawTitle,
    accentColor: PALETTE.info,
    format,
  });
}

export function drawTopAssistCard(
  canvas: HTMLCanvasElement,
  { playerName, assists, drawTitle, format }: { playerName: string; assists: number; drawTitle: string } & CardOptions
) {
  return drawStatCard(canvas, {
    tagLabel: "Garçom do dia",
    title: playerName,
    segments: [{ value: assists, label: assists === 1 ? "Assistência" : "Assistências" }],
    footerLabel: drawTitle,
    accentColor: PALETTE.accent,
    format,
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
    format,
    homeCrest,
    awayCrest,
  }: {
    homeTeamName: string;
    awayTeamName: string;
    homeScore: number;
    awayScore: number;
    finished: boolean;
    drawTitle: string;
    format?: CardFormat;
    homeCrest?: string | null;
    awayCrest?: string | null;
  }
) {
  return drawScoreboardCard(canvas, {
    homeTeamName,
    awayTeamName,
    homeScore,
    awayScore,
    tagLabel: finished ? "Placar final" : "Ao vivo",
    footerLabel: drawTitle,
    format,
    homeCrest,
    awayCrest,
  });
}

export function drawStandingsCard(
  canvas: HTMLCanvasElement,
  { rows, drawTitle, format }: { rows: StandingRow[]; drawTitle: string; format?: CardFormat }
) {
  return drawTableCard(canvas, { rows, footerLabel: drawTitle, format });
}

/** Proporção do canvas, para a prévia na tela não distorcer. */
export function aspectRatioFor(format: CardFormat): string {
  const l = layoutFor(format);
  return `${l.width} / ${l.height}`;
}

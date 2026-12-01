/** Lado máximo do escudo guardado; ele nunca é exibido maior que isso. */
const MAX_SIDE = 256;

/** Mesmo teto do servidor (`crest.pure.ts`), repetido aqui para falhar antes de subir. */
export const CREST_MAX_BYTES = 64 * 1024;

const QUALITY_STEPS = [0.85, 0.7, 0.55, 0.4];

export class CrestTooLargeError extends Error {
  constructor() {
    super("Não deu para comprimir essa imagem abaixo de 64 KB. Tente uma mais simples ou menor.");
  }
}

function decodedBytes(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Arquivo não é uma imagem que o navegador consiga abrir."));
    };
    image.src = url;
  });
}

/**
 * Reduz a imagem a no máximo 256px de lado e devolve um data URI WebP que
 * cabe no teto.
 *
 * O trabalho é feito aqui, e não no servidor, porque o deploy é uma função
 * serverless sem disco e sem biblioteca de imagem — e porque mandar 8 MB de
 * foto para o servidor recusar seria desperdício dos dois lados. A qualidade
 * cai por degraus até caber; se nem no degrau mais baixo couber, falha com
 * recado em vez de gravar algo grande demais.
 */
export async function fileToCrestDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
    // SVG fica de fora: é documento executável, e escudo é desenho.
    throw new Error("Escolha uma imagem PNG, JPEG ou WebP.");
  }

  const image = await loadImage(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Este navegador não conseguiu processar a imagem.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  for (const quality of QUALITY_STEPS) {
    const dataUrl = canvas.toDataURL("image/webp", quality);
    // Navegador sem WebP devolve PNG silenciosamente; aí não adianta insistir
    // na qualidade, que o PNG ignora.
    if (!dataUrl.startsWith("data:image/webp")) {
      if (decodedBytes(dataUrl) <= CREST_MAX_BYTES) return dataUrl;
      break;
    }
    if (decodedBytes(dataUrl) <= CREST_MAX_BYTES) return dataUrl;
  }

  throw new CrestTooLargeError();
}

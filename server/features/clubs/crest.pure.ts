import { z } from "zod";

/**
 * Teto do escudo, em bytes decodificados.
 *
 * O escudo é guardado como data URI numa coluna `text`, não em object
 * storage: o deploy é uma função serverless sem disco, e trazer um serviço de
 * blob só por causa disso seria infraestrutura nova para resolver pouco. Um
 * desenho exibido no máximo a 256px, reamostrado e comprimido para WebP pelo
 * próprio navegador, fica na casa das dezenas de KB — 64 KB dá folga sem
 * deixar ninguém subir foto de celular inteira para dentro do Postgres.
 */
export const CREST_MAX_BYTES = 64 * 1024;

/**
 * Formatos aceitos. SVG fica de fora de propósito: é documento executável,
 * carrega `<script>`, e um escudo é desenho. WebP é o alvo; png e jpeg ficam
 * como rede para navegador que não exporte WebP pelo canvas.
 */
const ALLOWED_MIME = ["image/webp", "image/png", "image/jpeg"] as const;

const DATA_URL = /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/]+={0,2})$/;

/** Tamanho do payload decodificado, sem alocar o buffer. */
function decodedBytes(base64: string): number {
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

export const crestDataUrlSchema = z
  .string()
  .nullable()
  .superRefine((value, context) => {
    if (value === null) return;

    const match = DATA_URL.exec(value);
    if (!match) {
      context.addIssue({ code: "custom", message: "O escudo precisa ser uma imagem em data URI base64." });
      return;
    }

    const [, mime, base64] = match;
    if (!ALLOWED_MIME.includes(mime as (typeof ALLOWED_MIME)[number])) {
      context.addIssue({ code: "custom", message: `Formato não aceito: ${mime}. Use WebP, PNG ou JPEG.` });
      return;
    }

    const bytes = decodedBytes(base64);
    if (bytes > CREST_MAX_BYTES) {
      context.addIssue({
        code: "custom",
        message: `O escudo tem ${Math.round(bytes / 1024)} KB; o limite é ${CREST_MAX_BYTES / 1024} KB.`,
      });
    }
  });

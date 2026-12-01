import { describe, expect, test } from "vitest";
import { CREST_MAX_BYTES, crestDataUrlSchema } from "./crest.pure.js";

/** Monta um data URI do tipo pedido com um payload de N bytes aproximados. */
function dataUrl(mime: string, bytes: number): string {
  // base64 cresce 4/3; pedir `bytes` de payload decodificado.
  const raw = "a".repeat(Math.ceil((bytes * 4) / 3));
  return `data:${mime};base64,${raw}`;
}

describe("crestDataUrlSchema", () => {
  test("aceita um WebP pequeno", () => {
    expect(crestDataUrlSchema.safeParse(dataUrl("image/webp", 5_000)).success).toBe(true);
  });

  test("aceita png e jpeg, que é o que o navegador pode produzir como fallback", () => {
    expect(crestDataUrlSchema.safeParse(dataUrl("image/png", 5_000)).success).toBe(true);
    expect(crestDataUrlSchema.safeParse(dataUrl("image/jpeg", 5_000)).success).toBe(true);
  });

  test("aceita null, porque clube sem escudo é legítimo", () => {
    expect(crestDataUrlSchema.safeParse(null).success).toBe(true);
  });

  test("recusa imagem acima do teto", () => {
    const result = crestDataUrlSchema.safeParse(dataUrl("image/webp", CREST_MAX_BYTES + 1_000));
    expect(result.success).toBe(false);
  });

  test("recusa o que não é imagem", () => {
    expect(crestDataUrlSchema.safeParse(dataUrl("application/pdf", 1_000)).success).toBe(false);
    expect(crestDataUrlSchema.safeParse(dataUrl("text/html", 1_000)).success).toBe(false);
  });

  test("recusa SVG, que carrega script", () => {
    // Um escudo é desenho, não documento executável.
    expect(crestDataUrlSchema.safeParse(dataUrl("image/svg+xml", 1_000)).success).toBe(false);
  });

  test("recusa string que não é data URI", () => {
    expect(crestDataUrlSchema.safeParse("https://exemplo.com/escudo.png").success).toBe(false);
    expect(crestDataUrlSchema.safeParse("escudo.png").success).toBe(false);
    expect(crestDataUrlSchema.safeParse("").success).toBe(false);
  });

  test("recusa data URI sem base64", () => {
    expect(crestDataUrlSchema.safeParse("data:image/webp,algumacoisa").success).toBe(false);
  });

  test("recusa base64 com caractere inválido", () => {
    expect(crestDataUrlSchema.safeParse("data:image/webp;base64,abc$%&").success).toBe(false);
  });
});

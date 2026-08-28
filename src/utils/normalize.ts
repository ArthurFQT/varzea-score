/**
 * Normaliza um nome para comparação: remove acentos, pontuação e
 * diferenças de maiúsculas/espaçamento, para que "Ítalo" e "italo"
 * casem com o mesmo registro no banco de jogadores.
 */
export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}

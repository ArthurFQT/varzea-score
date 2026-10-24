export interface TeamColor {
  ring: string;
  text: string;
  dot: string;
}

export const TEAM_COLORS: TeamColor[] = [
  { ring: "ring-emerald-700", text: "text-emerald-400", dot: "Verde" },
  { ring: "ring-sky-700", text: "text-sky-400", dot: "Azul" },
  { ring: "ring-amber-700", text: "text-amber-400", dot: "Amarelo" },
  { ring: "ring-rose-700", text: "text-rose-400", dot: "Vermelho" },
  { ring: "ring-violet-700", text: "text-violet-400", dot: "Roxo" },
  { ring: "ring-orange-700", text: "text-orange-400", dot: "Laranja" },
];

/** Hex equivalents of TEAM_COLORS, same order, for contexts that can't use Tailwind classes (canvas). */
export const TEAM_ACCENT_HEX: string[] = ["#c9f180", "#38bdf8", "#fbbf24", "#fb7185", "#a78bfa", "#fb923c"];

export function teamColorForIndex(index: number): TeamColor {
  return TEAM_COLORS[index % TEAM_COLORS.length];
}

export function teamAccentHexForIndex(index: number): string {
  return TEAM_ACCENT_HEX[index % TEAM_ACCENT_HEX.length];
}

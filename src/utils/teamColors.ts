export interface TeamColor {
  ring: string;
  text: string;
  dot: string;
}

export const TEAM_COLORS: TeamColor[] = [
  { ring: "ring-[var(--team-1)]", text: "text-[var(--team-1)]", dot: "Verde" },
  { ring: "ring-[var(--team-2)]", text: "text-[var(--team-2)]", dot: "Azul" },
  { ring: "ring-[var(--team-3)]", text: "text-[var(--team-3)]", dot: "Amarelo" },
  { ring: "ring-[var(--team-4)]", text: "text-[var(--team-4)]", dot: "Vermelho" },
  { ring: "ring-[var(--team-5)]", text: "text-[var(--team-5)]", dot: "Roxo" },
  { ring: "ring-[var(--team-6)]", text: "text-[var(--team-6)]", dot: "Laranja" },
];

/** Hex equivalents of TEAM_COLORS, same order, for contexts that can't use Tailwind classes (canvas). */
export const TEAM_ACCENT_HEX: string[] = ["#43b566", "#5fb4d9", "#ffb23e", "#e23b3b", "#9b7fd4", "#e08a4c"];

export function teamColorForIndex(index: number): TeamColor {
  return TEAM_COLORS[index % TEAM_COLORS.length];
}

export function teamAccentHexForIndex(index: number): string {
  return TEAM_ACCENT_HEX[index % TEAM_ACCENT_HEX.length];
}

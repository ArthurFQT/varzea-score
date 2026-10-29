export interface TeamColor {
  ring: string;
  text: string;
  dot: string;
  cssVar: string;
}

export const TEAM_COLORS: TeamColor[] = [
  { ring: "ring-[var(--team-1)]", text: "text-[var(--team-1)]", dot: "Verde", cssVar: "--team-1" },
  { ring: "ring-[var(--team-2)]", text: "text-[var(--team-2)]", dot: "Azul", cssVar: "--team-2" },
  { ring: "ring-[var(--team-3)]", text: "text-[var(--team-3)]", dot: "Amarelo", cssVar: "--team-3" },
  { ring: "ring-[var(--team-4)]", text: "text-[var(--team-4)]", dot: "Vermelho", cssVar: "--team-4" },
  { ring: "ring-[var(--team-5)]", text: "text-[var(--team-5)]", dot: "Roxo", cssVar: "--team-5" },
  { ring: "ring-[var(--team-6)]", text: "text-[var(--team-6)]", dot: "Laranja", cssVar: "--team-6" },
];

/**
 * Light tint of a team color mixed into --surface, for use as a background
 * behind --ink text. Keeps contrast safe across all 6 team hues and both
 * themes instead of using the full-strength token as a text background.
 */
export function teamBandBackground(cssVar: string): string {
  return `color-mix(in srgb, var(${cssVar}) 24%, var(--surface))`;
}

export function teamBandBorder(cssVar: string): string {
  return `color-mix(in srgb, var(${cssVar}) 45%, var(--border))`;
}

/** Hex equivalents of TEAM_COLORS, same order, for contexts that can't use Tailwind classes (canvas). */
export const TEAM_ACCENT_HEX: string[] = ["#43b566", "#5fb4d9", "#ffb23e", "#e23b3b", "#9b7fd4", "#e08a4c"];

export function teamColorForIndex(index: number): TeamColor {
  return TEAM_COLORS[index % TEAM_COLORS.length];
}

export function teamAccentHexForIndex(index: number): string {
  return TEAM_ACCENT_HEX[index % TEAM_ACCENT_HEX.length];
}

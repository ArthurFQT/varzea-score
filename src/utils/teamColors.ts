import type { TeamColorKey } from "../types/player";

export interface TeamColor {
  key: TeamColorKey;
  label: string;
  /** Classe de texto/ícone usada em listas e tabelas. */
  text: string;
  /** Ring do card do time (borda de destaque). */
  ring: string;
  /** Fundo sólido do "chip" de camisa (ícone/distintivo colorido). */
  chipBg: string;
  /** Texto/ícone em cima do chip, para manter contraste. */
  chipText: string;
  /** Ring extra no chip, só pra branco/preto não se perderem no fundo. */
  chipRing: string;
  /** Brilho (box-shadow) usado nos lugares mais "chamativos", como o placar ao vivo. */
  glow: string;
  /** Hex equivalente, para contextos que não aceitam classes Tailwind (canvas). */
  hex: string;
}

export const TEAM_COLOR_KEYS: TeamColorKey[] = ["branco", "amarelo", "azul", "preto"];

const TEAM_COLORS: Record<TeamColorKey, TeamColor> = {
  branco: {
    key: "branco",
    label: "Branco",
    text: "text-zinc-100",
    ring: "ring-zinc-300/70",
    chipBg: "bg-white",
    chipText: "text-zinc-900",
    chipRing: "ring-2 ring-zinc-900/15",
    glow: "shadow-[0_0_20px_rgba(255,255,255,0.35)]",
    hex: "#ffffff",
  },
  amarelo: {
    key: "amarelo",
    label: "Amarelo",
    text: "text-amber-300",
    ring: "ring-amber-400/70",
    chipBg: "bg-amber-400",
    chipText: "text-zinc-900",
    chipRing: "ring-2 ring-amber-200/40",
    glow: "shadow-[0_0_20px_rgba(251,191,36,0.5)]",
    hex: "#fbbf24",
  },
  azul: {
    key: "azul",
    label: "Azul",
    text: "text-sky-400",
    ring: "ring-sky-500/70",
    chipBg: "bg-sky-500",
    chipText: "text-white",
    chipRing: "ring-2 ring-sky-200/30",
    glow: "shadow-[0_0_20px_rgba(14,165,233,0.5)]",
    hex: "#0ea5e9",
  },
  preto: {
    key: "preto",
    label: "Preto",
    text: "text-zinc-300",
    ring: "ring-zinc-500/70",
    chipBg: "bg-zinc-950",
    chipText: "text-white",
    chipRing: "ring-2 ring-zinc-300/40",
    glow: "shadow-[0_0_20px_rgba(255,255,255,0.2)]",
    hex: "#0a0a0a",
  },
};

/**
 * Light tint of a color mixed into --surface, for use as a background
 * behind --ink text. Keeps contrast safe across themes instead of using
 * the full-strength token as a text background.
 */
export function teamBandBackground(cssVar: string): string {
  return `color-mix(in srgb, var(${cssVar}) 24%, var(--surface))`;
}

export function teamBandBorder(cssVar: string): string {
  return `color-mix(in srgb, var(${cssVar}) 45%, var(--border))`;
}

/** Cor do time: usa a escolhida pelo usuário, ou roda entre as 4 pelo índice se ainda não escolheu. */
export function teamColorFor(color: TeamColorKey | null | undefined, fallbackIndex = 0): TeamColor {
  const key = color ?? TEAM_COLOR_KEYS[((fallbackIndex % TEAM_COLOR_KEYS.length) + TEAM_COLOR_KEYS.length) % TEAM_COLOR_KEYS.length];
  return TEAM_COLORS[key];
}

/** Hex da cor do time, para canvas (figurinhas de story), que não aceita classes Tailwind. */
export function teamColorHex(color: TeamColorKey | null | undefined, fallbackIndex = 0): string {
  return teamColorFor(color, fallbackIndex).hex;
}

/** Nome padrão do time baseado na cor (ex: "Time Branco"), usado sempre que ninguém digitou um nome próprio. */
export function defaultTeamName(color: TeamColorKey | null | undefined, fallbackIndex = 0): string {
  return `Time ${teamColorFor(color, fallbackIndex).label}`;
}

/** Nome exibido do time: o que foi digitado prevalece, senão cai no nome padrão pela cor. */
export function resolveTeamName(team: { name?: string | null; color?: TeamColorKey | null }, fallbackIndex = 0): string {
  return team.name?.trim() || defaultTeamName(team.color, fallbackIndex);
}

/** Estrelas de habilidade, de 1 (mais fraco) a 5 (mais forte). */
export type Stars = 1 | 2 | 3 | 4 | 5;

/** Uma linha extraída da lista colada, antes de virar um jogador confirmado. */
export interface ParsedEntry {
  id: string;
  name: string;
  isPago: boolean;
  hasCheck: boolean;
  include: boolean;
  raw: string;
}

/** Jogador já cruzado com o banco de notas, pronto para o sorteio. */
export interface RatedPlayer extends ParsedEntry {
  /** Chave normalizada usada para casar com o banco de jogadores. */
  key: string;
  stars: Stars | null;
}

/** Registro persistido de um jogador no banco local. */
export interface PlayerRecord {
  name: string;
  stars: Stars;
}

/** Banco de jogadores: chave normalizada -> registro. */
export type PlayerDatabase = Record<string, PlayerRecord>;

/** Um time já balanceado, com o total de estrelas somado. */
export interface Team {
  players: RatedPlayer[];
  totalStars: number;
  goalkeeper: RatedPlayer | null;
}

export const STEPS = ["paste", "review", "ratings", "teams"] as const;
export type Step = (typeof STEPS)[number];

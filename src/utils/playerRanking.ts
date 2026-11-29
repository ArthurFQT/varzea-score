import type { PlayerAggregate } from "../types/player";
import { normalize } from "./normalize";

export type PlayerSort = "name" | "stars" | "goals" | "assists" | "matches" | "winRate";

export interface RankOptions {
  query: string;
  sortBy: PlayerSort;
}

/** Jogos mínimos para um aproveitamento virar destaque; abaixo disso é amostra pequena. */
const MIN_MATCHES_FOR_RATE = 4;

export function winRate(player: PlayerAggregate): number {
  return player.matches === 0 ? 0 : player.wins / player.matches;
}

const COMPARATORS: Record<PlayerSort, (left: PlayerAggregate, right: PlayerAggregate) => number> = {
  name: () => 0,
  stars: (left, right) => right.stars - left.stars,
  goals: (left, right) => right.goals - left.goals,
  assists: (left, right) => right.assists - left.assists,
  matches: (left, right) => right.matches - left.matches,
  winRate: (left, right) => winRate(right) - winRate(left),
};

/**
 * Filtra pelo nome e ordena o elenco.
 *
 * A busca passa por `normalize`, a mesma do resto do app, então "italo" acha
 * "Ítalo" — quem procura no celular não digita acento. O nome é sempre o
 * último critério de desempate, para a lista não dançar entre carregamentos.
 */
export function rankPlayers(players: PlayerAggregate[], { query, sortBy }: RankOptions): PlayerAggregate[] {
  const term = normalize(query);
  const filtered = term ? players.filter((player) => normalize(player.name).includes(term)) : [...players];

  return filtered.sort(
    (left, right) => COMPARATORS[sortBy](left, right) || left.name.localeCompare(right.name, "pt-BR")
  );
}

export interface Highlights {
  topScorer: PlayerAggregate | null;
  bestWinRate: PlayerAggregate | null;
  mostPresent: PlayerAggregate | null;
}

function best(
  players: PlayerAggregate[],
  score: (player: PlayerAggregate) => number
): PlayerAggregate | null {
  const ranked = players
    .filter((player) => score(player) > 0)
    .sort((left, right) => score(right) - score(left) || left.name.localeCompare(right.name, "pt-BR"));
  return ranked[0] ?? null;
}

/**
 * Os três destaques do elenco. Cada um devolve null quando ninguém se
 * qualifica — grupo que ainda não marcou gol não tem artilheiro, e dizer que
 * tem seria inventar.
 */
export function pickHighlights(players: PlayerAggregate[]): Highlights {
  return {
    topScorer: best(players, (player) => player.goals),
    bestWinRate: best(players, (player) => (player.matches >= MIN_MATCHES_FOR_RATE ? winRate(player) : 0)),
    mostPresent: best(players, (player) => player.peladas),
  };
}

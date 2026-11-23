import type { RatedPlayer, Team } from "../types/player";
import { TEAM_COLOR_KEYS } from "./teamColors";

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Distribui jogadores de linha em times o mais equilibrado possível.
 *
 * Estratégia gulosa (parecida com o algoritmo LPT de balanceamento de
 * carga): embaralha para variar o resultado a cada sorteio, ordena por
 * estrelas decrescentes e vai colocando cada jogador no time com a
 * menor soma de estrelas até o momento, respeitando o tamanho máximo
 * por time.
 */
export function balanceOutfieldPlayers(players: RatedPlayer[], playersPerTeam: number): Team[] {
  const total = players.length;
  if (total === 0 || playersPerTeam <= 0) return [];

  const numTeams = Math.max(1, Math.round(total / playersPerTeam));
  const maxSize = Math.ceil(total / numTeams);

  const ordered = shuffle(players).sort((a, b) => (b.stars ?? 1) - (a.stars ?? 1));

  const teams: Team[] = Array.from({ length: numTeams }, (_, index) => ({
    players: [],
    totalStars: 0,
    goalkeeper: null,
    color: TEAM_COLOR_KEYS[index % TEAM_COLOR_KEYS.length],
  }));

  for (const player of ordered) {
    const candidates = teams.filter((t) => t.players.length < maxSize);
    const pool = candidates.length > 0 ? candidates : teams;
    pool.sort((a, b) => a.totalStars - b.totalStars);
    const target = pool[0];
    target.players.push(player);
    target.totalStars += player.stars ?? 1;
  }

  return teams;
}

export interface GoalkeeperAssignment {
  teams: Team[];
  leftover: RatedPlayer[];
}

/**
 * Distribui goleiros um por time, priorizando os times na ordem
 * embaralhada. Se sobrar goleiro (mais goleiros que times), quem sobra
 * volta como reserva.
 */
export function assignGoalkeepers(teams: Team[], goalkeepers: RatedPlayer[]): GoalkeeperAssignment {
  const sortedGks = [...goalkeepers].sort((a, b) => (b.stars ?? 1) - (a.stars ?? 1));
  const teamOrder = shuffle(teams.map((_, i) => i));

  const result = teams.map((t) => ({ ...t, goalkeeper: null as RatedPlayer | null }));
  sortedGks.forEach((gk, idx) => {
    if (idx < teamOrder.length) {
      result[teamOrder[idx]].goalkeeper = gk;
    }
  });

  return { teams: result, leftover: sortedGks.slice(teamOrder.length) };
}

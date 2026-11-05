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

/** Cor do uniforme do time, escolhida pelo usuário. */
export type TeamColorKey = "branco" | "amarelo" | "azul" | "preto";

/** Um time já balanceado, com o total de estrelas somado. */
export interface Team {
  id?: string;
  name?: string;
  captainPlayerKey?: string | null;
  color?: TeamColorKey | null;
  players: RatedPlayer[];
  totalStars: number;
  goalkeeper: RatedPlayer | null;
}

export interface SavedDraw {
  drawEventId: string;
  title?: string;
  playersPerTeam?: number;
  useGoalkeepers?: boolean;
  createdAt?: string;
  teams: Team[];
}

export interface DrawSummary {
  drawEventId: string;
  title: string;
  createdAt: string;
}

export interface MatchRecord {
  id: string;
  drawEventId: string;
  homeTeamId: string;
  awayTeamId: string;
  ruleLimit: number;
  goalLimit: number;
  allowPenalties: number;
  homeScore: number;
  awayScore: number;
  status: "scheduled" | "running" | "finished";
  finishReason: "time" | "goals" | "manual" | "penalties" | "draw_both_out" | null;
  penaltyWinnerTeamId: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  goals?: GoalRecord[];
}

export interface GoalRecord {
  id: string;
  matchId: string;
  teamId: string;
  playerKey: string | null;
  playerName: string | null;
  assistPlayerKey: string | null;
  assistPlayerName: string | null;
  minute: number | null;
  createdAt: string;
}

export interface StatsSummary {
  start: string;
  end: string;
  totalMatches: number;
  scorers: { playerKey: string | null; name: string; goals: number }[];
  assists: { playerKey: string; name: string; assists: number }[];
}

export const STEPS = ["paste", "review", "ratings", "teams"] as const;
export type Step = (typeof STEPS)[number];

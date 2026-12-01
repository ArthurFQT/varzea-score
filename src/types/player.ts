import type { EventStatus } from "./event";
/** Estrelas de habilidade, de 1 (mais fraco) a 5 (mais forte). */
export type Stars = 1 | 2 | 3 | 4 | 5;

export type PlayerPosition = "line" | "goalkeeper";

/** Perfil do banco de jogadores ainda sem conta vinculada, para a etapa "quem é você" do cadastro. Nunca traz estrelas. */
export interface ClaimablePlayer {
  key: string;
  name: string;
  preferredPosition: PlayerPosition;
}

/** Jogador do elenco, visível a qualquer jogador logado. Nunca traz estrelas. */
export interface RosterPlayer {
  key: string;
  name: string;
  preferredPosition: PlayerPosition;
}

/** Perfil do jogador vinculado à conta logada. Nunca traz estrelas. */
export interface MyPlayerProfile {
  key: string;
  name: string;
  preferredPosition: PlayerPosition;
}

export interface PlayerHistoryEntry {
  drawEventId: string;
  title: string;
  createdAt: string;
  teamName: string;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goals: number;
  assists: number;
}

export interface PlayerHistorySummary {
  peladas: number;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goals: number;
  assists: number;
}

export interface PlayerHistoryResponse {
  entries: PlayerHistoryEntry[];
  summary: PlayerHistorySummary;
}

/** Uma linha extraída da lista colada, antes de virar um jogador confirmado. */
export interface ParsedEntry {
  id: string;
  name: string;
  isPago: boolean;
  hasCheck: boolean;
  include: boolean;
  raw: string;
  /** Presente quando a entrada veio de uma auto-confirmação (não do paste do WhatsApp). */
  signupId?: string;
  /** Chave do jogador do banco ao qual esse signup foi vinculado, se houver. */
  linkedPlayerKey?: string | null;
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
  /** Ausente em registros antigos ainda não migrados; o servidor assume "line" por padrão. */
  preferredPosition?: PlayerPosition;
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
  /** Clube que esta escalação representa; nulo em pelada, onde o time é do dia. */
  clubId?: string | null;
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

export type SignupEventType = "pelada" | "tournament";

export interface SignupWindow {
  id: string;
  title: string;
  /** Estado do evento dono da lista; só "signups_open" aceita confirmação. */
  status: EventStatus;
  lineLimit: number | null;
  goalkeeperLimit: number | null;
  lineConfirmed: number;
  lineWaiting: number;
  goalkeeperConfirmed: number;
  goalkeeperWaiting: number;
  eventType: SignupEventType;
  scheduledAt: string | null;
  formatNotes: string | null;
}

/** Jogador do banco com o desempenho acumulado, para a tela de elenco. */
export interface PlayerAggregate {
  key: string;
  name: string;
  stars: Stars;
  preferredPosition: PlayerPosition;
  peladas: number;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goals: number;
  assists: number;
}

export type SignupStatus = "confirmed" | "waiting";

export interface SignupRow {
  signupId: string;
  /** Nulo quando o admin adicionou a pessoa na mão, sem conta. */
  userId: string | null;
  userName: string | null;
  guestName: string | null;
  wantsGoalkeeper: boolean;
  status: SignupStatus;
  confirmedAt: string;
  linkedPlayerKey: string | null;
  linkedPlayerName: string | null;
}

export interface MySignup {
  wantsGoalkeeper: boolean;
  status: SignupStatus;
  withdrawnAt: string | null;
  waitlistPosition: number | null;
}

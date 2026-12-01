import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  timestamp,
  unique,
  uniqueIndex,
  text,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
export const matchStatus = pgEnum("match_status", ["scheduled", "running", "finished"]);
export const userRole = pgEnum("user_role", ["admin", "player"]);
export const signupWindowStatus = pgEnum("signup_window_status", ["open", "closed"]);
export const eventStatus = pgEnum("event_status", ["scheduled", "signups_open", "in_progress", "finished", "cancelled"]);
export const signupStatus = pgEnum("signup_status", ["confirmed", "waiting"]);
export const playerPosition = pgEnum("player_position", ["line", "goalkeeper"]);
export const signupEventType = pgEnum("signup_event_type", ["pelada", "tournament"]);
export const teamColor = pgEnum("team_color", ["branco", "amarelo", "azul", "preto"]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    role: userRole("role").notNull().default("player"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("users_email_unique").on(sql`lower(${table.email})`)]
);

export const players = pgTable(
  "players",
  {
    key: varchar("key", { length: 160 }).primaryKey(),
    name: varchar("name", { length: 160 }).notNull(),
    stars: integer("stars").notNull(),
    preferredPosition: playerPosition("preferred_position").notNull().default("line"),
    inPlayerDatabase: boolean("in_player_database").notNull().default(true),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    check("players_stars_between_1_and_5", sql`${table.stars} between 1 and 5`),
    uniqueIndex("players_user_id_unique").on(table.userId),
  ]
);

/**
 * Evento é a raiz: uma pelada ou um torneio com data própria e ciclo de vida
 * próprio. Nasceu de `signup_windows`, que já carregava título, tipo, data e
 * limites — promovê-la evita duplicar o conceito.
 *
 * A cópia preservou os uuids originais, então `signups.signup_window_id` já
 * aponta para o evento correspondente. A tabela antiga segue no banco, sem uso
 * no código, até a Etapa 3 repontar a FK e derrubá-la.
 */
export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 160 }).notNull(),
  status: eventStatus("status").notNull().default("scheduled"),
  eventType: signupEventType("event_type").notNull().default("pelada"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  description: varchar("description", { length: 1000 }),
  formatNotes: varchar("format_notes", { length: 500 }),
  lineLimit: integer("line_limit"),
  goalkeeperLimit: integer("goalkeeper_limit"),
  createdByUserId: uuid("created_by_user_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
});

/**
 * Clube: time que atravessa eventos, com identidade visual própria.
 *
 * Diferente de `teams`, que é a escalação de um sorteio e morre com ele.
 * Separar preserva todo o histórico de partida, que aponta para `teams.id`:
 * pelada continua gerando time sem clube, e torneio amarra cada time a um.
 *
 * O escudo é um data URI em `text` — ver `crest.pure.ts` para o porquê e para
 * o teto de 64 KB.
 */
export const clubs = pgTable("clubs", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  shortName: varchar("short_name", { length: 12 }),
  crest: text("crest"),
  primaryColor: varchar("primary_color", { length: 9 }),
  secondaryColor: varchar("secondary_color", { length: 9 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Plantel do clube: quem pertence ao time, atravessando eventos.
 *
 * Diferente de `team_players`, que é quem jogou numa escalação daquele
 * sorteio. O plantel é o elenco fixo — serve para montar o time do torneio
 * sem resortear, e para o clube ter identidade além do escudo.
 */
export const clubPlayers = pgTable(
  "club_players",
  {
    clubId: uuid("club_id")
      .notNull()
      .references(() => clubs.id, { onDelete: "cascade" }),
    playerKey: varchar("player_key", { length: 160 })
      .notNull()
      .references(() => players.key, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.clubId, table.playerKey] })]
);

export const drawEvents = pgTable("draw_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  /** Evento ao qual este sorteio pertence. Um evento comporta vários (peladas preparatórias). */
  eventId: uuid("event_id").references(() => events.id, { onDelete: "set null" }),
  title: varchar("title", { length: 160 }).notNull(),
  playersPerTeam: integer("players_per_team").notNull(),
  useGoalkeepers: integer("use_goalkeepers").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const teams = pgTable("teams", {
  id: uuid("id").defaultRandom().primaryKey(),
  drawEventId: uuid("draw_event_id")
    .notNull()
    .references(() => drawEvents.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 80 }).notNull(),
  captainPlayerKey: varchar("captain_player_key", { length: 160 }).references(() => players.key, { onDelete: "set null" }),
  totalStars: integer("total_stars").notNull().default(0),
  sortOrder: integer("sort_order").notNull(),
  color: teamColor("color"),
  /** Clube que esta escalação representa. Nulo em pelada, onde o time é do dia. */
  clubId: uuid("club_id").references(() => clubs.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  // Duas gravações concorrentes da mesma escalação duplicavam os times:
  // updateTeamsForDraw lê e só depois decide entre UPDATE e INSERT. A
  // restrição faz a corrida virar erro em vez de dado duplicado.
  unique("teams_draw_event_id_sort_order_unique").on(table.drawEventId, table.sortOrder),
]);

export const teamPlayers = pgTable(
  "team_players",
  {
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    playerKey: varchar("player_key", { length: 160 })
      .notNull()
      .references(() => players.key),
    sortOrder: integer("sort_order").notNull(),
    isGoalkeeper: integer("is_goalkeeper").notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.teamId, table.playerKey] })]
);

export const matches = pgTable("matches", {
  id: uuid("id").defaultRandom().primaryKey(),
  drawEventId: uuid("draw_event_id")
    .notNull()
    .references(() => drawEvents.id, { onDelete: "cascade" }),
  homeTeamId: uuid("home_team_id")
    .notNull()
    .references(() => teams.id),
  awayTeamId: uuid("away_team_id")
    .notNull()
    .references(() => teams.id),
  ruleLimit: integer("rule_limit").notNull(),
  goalLimit: integer("goal_limit").notNull().default(2),
  allowPenalties: integer("allow_penalties").notNull().default(0),
  homeScore: integer("home_score").notNull().default(0),
  awayScore: integer("away_score").notNull().default(0),
  status: matchStatus("status").notNull().default("scheduled"),
  finishReason: varchar("finish_reason", { length: 40 }),
  penaltyWinnerTeamId: uuid("penalty_winner_team_id").references(() => teams.id),
  startedAt: timestamp("started_at", { withTimezone: true }),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const goals = pgTable("goals", {
  id: uuid("id").defaultRandom().primaryKey(),
  matchId: uuid("match_id")
    .notNull()
    .references(() => matches.id, { onDelete: "cascade" }),
  teamId: uuid("team_id")
    .notNull()
    .references(() => teams.id),
  playerKey: varchar("player_key", { length: 160 }).references(() => players.key),
  assistPlayerKey: varchar("assist_player_key", { length: 160 }).references(() => players.key),
  minute: integer("minute"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/** @deprecated Substituída por `events`. Mantida só até a Etapa 3 repontar `signups`. */
export const signupWindows = pgTable("signup_windows", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 160 }).notNull(),
  status: signupWindowStatus("status").notNull().default("open"),
  lineLimit: integer("line_limit"),
  goalkeeperLimit: integer("goalkeeper_limit"),
  eventType: signupEventType("event_type").notNull().default("pelada"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  formatNotes: varchar("format_notes", { length: 500 }),
  drawEventId: uuid("draw_event_id").references(() => drawEvents.id, { onDelete: "set null" }),
  createdByUserId: uuid("created_by_user_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  closedAt: timestamp("closed_at", { withTimezone: true }),
});

export const tournamentLegs = pgEnum("tournament_legs", ["single", "double"]);
export const tournamentFinalStage = pgEnum("tournament_final_stage", ["none", "final", "semis"]);

/**
 * Configuração do torneio de um sorteio.
 *
 * Isto vivia no `localStorage`, então trocar de celular perdia o chaveamento
 * e nada disso aparecia na página pública. O chaveamento em si não é
 * guardado: é derivado de `teamIds` + formato por `buildTournamentFixtures`,
 * que é determinística. O que precisa de banco é a escolha, não o cálculo.
 */
export const tournaments = pgTable("tournaments", {
  drawEventId: uuid("draw_event_id")
    .primaryKey()
    .references(() => drawEvents.id, { onDelete: "cascade" }),
  /** Times participantes, na ordem escolhida — a ordem define o chaveamento. */
  teamIds: text("team_ids").array().notNull(),
  legs: tournamentLegs("legs").notNull().default("single"),
  finalStage: tournamentFinalStage("final_stage").notNull().default("final"),
  groupDurationMinutes: integer("group_duration_minutes").notNull().default(10),
  finalDurationMinutes: integer("final_duration_minutes").notNull().default(20),
  goalLimit: integer("goal_limit").notNull().default(30),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Liga um jogo do chaveamento à partida que o realizou.
 *
 * `fixture_id` é o id determinístico que `buildTournamentFixtures` gera
 * ("g-1-2", "final"), e não um uuid: é ele que sobrevive a recarregar a tela.
 */
export const tournamentFixtures = pgTable(
  "tournament_fixtures",
  {
    drawEventId: uuid("draw_event_id")
      .notNull()
      .references(() => tournaments.drawEventId, { onDelete: "cascade" }),
    fixtureId: varchar("fixture_id", { length: 40 }).notNull(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.drawEventId, table.fixtureId] })]
);

export const signups = pgTable(
  "signups",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    // Nome herdado de signup_windows; aponta para `events` desde a Etapa 2,
    // o que funciona porque a promoção preservou os uuids. Renomear para
    // event_id fica para a Etapa 3, junto com a derrubada da tabela antiga.
    signupWindowId: uuid("signup_window_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    /**
     * Nulo quando o admin adicionou a pessoa na mão, pela lista do WhatsApp.
     * Nem todo mundo da pelada tem conta, e exigir uma só para constar na
     * lista deixaria o organizador sem como registrar quem confirmou por fora.
     */
    userId: uuid("user_id").references(() => users.id),
    /** Nome digitado pelo admin; só vale quando não há conta vinculada. */
    guestName: varchar("guest_name", { length: 160 }),
    playerKey: varchar("player_key", { length: 160 }).references(() => players.key, { onDelete: "set null" }),
    wantsGoalkeeper: boolean("wants_goalkeeper").notNull().default(false),
    status: signupStatus("status").notNull().default("confirmed"),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }).defaultNow().notNull(),
    withdrawnAt: timestamp("withdrawn_at", { withTimezone: true }),
  },
  (table) => [uniqueIndex("signups_window_user_unique").on(table.signupWindowId, table.userId)]
);

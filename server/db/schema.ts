import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
export const matchStatus = pgEnum("match_status", ["scheduled", "running", "finished"]);
export const userRole = pgEnum("user_role", ["admin", "player"]);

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

export const drawEvents = pgTable("draw_events", {
  id: uuid("id").defaultRandom().primaryKey(),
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
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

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

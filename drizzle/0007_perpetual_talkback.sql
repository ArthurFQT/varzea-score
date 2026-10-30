CREATE TYPE "public"."player_position" AS ENUM('line', 'goalkeeper');--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "preferred_position" "player_position" DEFAULT 'line' NOT NULL;
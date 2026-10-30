CREATE TYPE "public"."player_position" AS ENUM('line', 'goalkeeper');--> statement-breakpoint
CREATE TYPE "public"."signup_event_type" AS ENUM('pelada', 'tournament');--> statement-breakpoint
CREATE TYPE "public"."signup_status" AS ENUM('confirmed', 'waiting');--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "preferred_position" "player_position" DEFAULT 'line' NOT NULL;--> statement-breakpoint
ALTER TABLE "signup_windows" ADD COLUMN "line_limit" integer;--> statement-breakpoint
ALTER TABLE "signup_windows" ADD COLUMN "goalkeeper_limit" integer;--> statement-breakpoint
ALTER TABLE "signup_windows" ADD COLUMN "event_type" "signup_event_type" DEFAULT 'pelada' NOT NULL;--> statement-breakpoint
ALTER TABLE "signup_windows" ADD COLUMN "scheduled_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "signup_windows" ADD COLUMN "format_notes" varchar(500);--> statement-breakpoint
ALTER TABLE "signups" ADD COLUMN "status" "signup_status" DEFAULT 'confirmed' NOT NULL;
CREATE TYPE "public"."signup_event_type" AS ENUM('pelada', 'tournament');--> statement-breakpoint
ALTER TABLE "signup_windows" ADD COLUMN "event_type" "signup_event_type" DEFAULT 'pelada' NOT NULL;--> statement-breakpoint
ALTER TABLE "signup_windows" ADD COLUMN "scheduled_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "signup_windows" ADD COLUMN "format_notes" varchar(500);
CREATE TYPE "public"."signup_status" AS ENUM('confirmed', 'waiting');--> statement-breakpoint
ALTER TABLE "signup_windows" ADD COLUMN "line_limit" integer;--> statement-breakpoint
ALTER TABLE "signup_windows" ADD COLUMN "goalkeeper_limit" integer;--> statement-breakpoint
ALTER TABLE "signups" ADD COLUMN "status" "signup_status" DEFAULT 'confirmed' NOT NULL;
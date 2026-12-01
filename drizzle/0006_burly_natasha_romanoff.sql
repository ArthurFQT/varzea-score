CREATE TYPE "public"."signup_window_status" AS ENUM('open', 'closed');--> statement-breakpoint
CREATE TABLE "signup_windows" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(160) NOT NULL,
	"status" "signup_window_status" DEFAULT 'open' NOT NULL,
	"draw_event_id" uuid,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"closed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "signups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"signup_window_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"player_key" varchar(160),
	"wants_goalkeeper" boolean DEFAULT false NOT NULL,
	"confirmed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"withdrawn_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "signup_windows" ADD CONSTRAINT "signup_windows_draw_event_id_draw_events_id_fk" FOREIGN KEY ("draw_event_id") REFERENCES "public"."draw_events"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signup_windows" ADD CONSTRAINT "signup_windows_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signups" ADD CONSTRAINT "signups_signup_window_id_signup_windows_id_fk" FOREIGN KEY ("signup_window_id") REFERENCES "public"."signup_windows"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signups" ADD CONSTRAINT "signups_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signups" ADD CONSTRAINT "signups_player_key_players_key_fk" FOREIGN KEY ("player_key") REFERENCES "public"."players"("key") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "signups_window_user_unique" ON "signups" USING btree ("signup_window_id","user_id");
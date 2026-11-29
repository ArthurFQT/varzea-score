CREATE TYPE "public"."tournament_final_stage" AS ENUM('none', 'final', 'semis');--> statement-breakpoint
CREATE TYPE "public"."tournament_legs" AS ENUM('single', 'double');--> statement-breakpoint
CREATE TABLE "tournament_fixtures" (
	"draw_event_id" uuid NOT NULL,
	"fixture_id" varchar(40) NOT NULL,
	"match_id" uuid NOT NULL,
	CONSTRAINT "tournament_fixtures_draw_event_id_fixture_id_pk" PRIMARY KEY("draw_event_id","fixture_id")
);
--> statement-breakpoint
CREATE TABLE "tournaments" (
	"draw_event_id" uuid PRIMARY KEY NOT NULL,
	"team_ids" text[] NOT NULL,
	"legs" "tournament_legs" DEFAULT 'single' NOT NULL,
	"final_stage" "tournament_final_stage" DEFAULT 'final' NOT NULL,
	"group_duration_minutes" integer DEFAULT 10 NOT NULL,
	"final_duration_minutes" integer DEFAULT 20 NOT NULL,
	"goal_limit" integer DEFAULT 30 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tournament_fixtures" ADD CONSTRAINT "tournament_fixtures_draw_event_id_tournaments_draw_event_id_fk" FOREIGN KEY ("draw_event_id") REFERENCES "public"."tournaments"("draw_event_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournament_fixtures" ADD CONSTRAINT "tournament_fixtures_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournaments" ADD CONSTRAINT "tournaments_draw_event_id_draw_events_id_fk" FOREIGN KEY ("draw_event_id") REFERENCES "public"."draw_events"("id") ON DELETE cascade ON UPDATE no action;
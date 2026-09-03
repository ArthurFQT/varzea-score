ALTER TABLE "matches" ADD COLUMN "allow_penalties" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "matches" ADD COLUMN "finish_reason" varchar(40);--> statement-breakpoint
ALTER TABLE "matches" ADD COLUMN "penalty_winner_team_id" uuid;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_penalty_winner_team_id_teams_id_fk" FOREIGN KEY ("penalty_winner_team_id") REFERENCES "public"."teams"("id") ON DELETE no action ON UPDATE no action;
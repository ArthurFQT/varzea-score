ALTER TABLE "goals" ADD COLUMN "assist_player_key" varchar(160);--> statement-breakpoint
ALTER TABLE "teams" ADD COLUMN "captain_player_key" varchar(160);--> statement-breakpoint
ALTER TABLE "goals" ADD CONSTRAINT "goals_assist_player_key_players_key_fk" FOREIGN KEY ("assist_player_key") REFERENCES "public"."players"("key") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teams" ADD CONSTRAINT "teams_captain_player_key_players_key_fk" FOREIGN KEY ("captain_player_key") REFERENCES "public"."players"("key") ON DELETE set null ON UPDATE no action;
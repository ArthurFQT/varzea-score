CREATE TABLE "club_players" (
	"club_id" uuid NOT NULL,
	"player_key" varchar(160) NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "club_players_club_id_player_key_pk" PRIMARY KEY("club_id","player_key")
);
--> statement-breakpoint
ALTER TABLE "club_players" ADD CONSTRAINT "club_players_club_id_clubs_id_fk" FOREIGN KEY ("club_id") REFERENCES "public"."clubs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "club_players" ADD CONSTRAINT "club_players_player_key_players_key_fk" FOREIGN KEY ("player_key") REFERENCES "public"."players"("key") ON DELETE cascade ON UPDATE no action;
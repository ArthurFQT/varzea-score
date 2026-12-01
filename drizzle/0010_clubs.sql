CREATE TABLE "clubs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"short_name" varchar(12),
	"crest" text,
	"primary_color" varchar(9),
	"secondary_color" varchar(9),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
-- Resquício da Etapa 2: o snapshot do 0009 não registrou o repontamento da FK,
-- que foi aplicado à mão. IF EXISTS para o arquivo poder rodar em banco que
-- já recebeu a mudança e em banco que ainda não recebeu.
ALTER TABLE "signups" DROP CONSTRAINT IF EXISTS "signups_signup_window_id_signup_windows_id_fk";
--> statement-breakpoint
ALTER TABLE "teams" ADD COLUMN "club_id" uuid;--> statement-breakpoint
ALTER TABLE "signups" ADD CONSTRAINT "signups_signup_window_id_events_id_fk" FOREIGN KEY ("signup_window_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teams" ADD CONSTRAINT "teams_club_id_clubs_id_fk" FOREIGN KEY ("club_id") REFERENCES "public"."clubs"("id") ON DELETE set null ON UPDATE no action;
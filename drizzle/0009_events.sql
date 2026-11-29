CREATE TYPE "public"."event_status" AS ENUM('scheduled', 'signups_open', 'in_progress', 'finished', 'cancelled');--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(160) NOT NULL,
	"status" "event_status" DEFAULT 'scheduled' NOT NULL,
	"event_type" "signup_event_type" DEFAULT 'pelada' NOT NULL,
	"scheduled_at" timestamp with time zone,
	"description" varchar(1000),
	"format_notes" varchar(500),
	"line_limit" integer,
	"goalkeeper_limit" integer,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"started_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "draw_events" ADD COLUMN "event_id" uuid;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "draw_events" ADD CONSTRAINT "draw_events_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- Promove cada signup_window a evento PRESERVANDO o uuid, para que
-- signups.signup_window_id continue apontando para o registro certo sem
-- precisar repontar a FK agora. open -> signups_open, closed -> finished.
INSERT INTO "events" (
  "id", "title", "status", "event_type", "scheduled_at", "format_notes",
  "line_limit", "goalkeeper_limit", "created_by_user_id", "created_at", "finished_at"
)
SELECT
  w."id", w."title",
  (CASE w."status" WHEN 'open' THEN 'signups_open' ELSE 'finished' END)::"public"."event_status",
  w."event_type", w."scheduled_at", w."format_notes",
  w."line_limit", w."goalkeeper_limit", w."created_by_user_id", w."created_at", w."closed_at"
FROM "signup_windows" w
ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
-- Inverte a posse: o sorteio passa a apontar para o evento, e não o contrário.
UPDATE "draw_events" d
SET "event_id" = w."id"
FROM "signup_windows" w
WHERE w."draw_event_id" = d."id" AND d."event_id" IS NULL;
--> statement-breakpoint
-- Reaponta a FK das inscrições de signup_windows para events. Não há perda:
-- a promoção preservou os uuids, então toda linha existente segue válida.
ALTER TABLE "signups" DROP CONSTRAINT IF EXISTS "signups_signup_window_id_signup_windows_id_fk";--> statement-breakpoint
ALTER TABLE "signups" ADD CONSTRAINT "signups_signup_window_id_events_id_fk" FOREIGN KEY ("signup_window_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;

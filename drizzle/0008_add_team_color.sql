CREATE TYPE "public"."team_color" AS ENUM('branco', 'amarelo', 'azul', 'preto');--> statement-breakpoint
ALTER TABLE "teams" ADD COLUMN "color" "team_color";
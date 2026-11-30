ALTER TABLE "signups" ALTER COLUMN "user_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "signups" ADD COLUMN "guest_name" varchar(160);
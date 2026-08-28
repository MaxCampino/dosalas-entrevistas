ALTER TABLE "match_results" ALTER COLUMN "subpuntajes" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "match_results" ALTER COLUMN "estado" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "match_results" ADD COLUMN "brief_match" jsonb;--> statement-breakpoint
ALTER TABLE "procesos" ADD COLUMN "brief_talento" text;
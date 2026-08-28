ALTER TABLE "responses" ADD COLUMN "exercise_answers" jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "responses" ADD COLUMN "exercise_results" jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "responses" ADD COLUMN "competency_scores" jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "responses" ADD COLUMN "competency_report" jsonb NOT NULL;
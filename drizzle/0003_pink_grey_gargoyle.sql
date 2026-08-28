CREATE TABLE "decision_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"applicant_id" uuid NOT NULL,
	"autor_email" text NOT NULL,
	"texto" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "match_results" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"applicant_id" uuid NOT NULL,
	"proceso_id" uuid NOT NULL,
	"perfil_version" integer,
	"match_global" numeric(5, 2),
	"subpuntajes" jsonb NOT NULL,
	"estado" jsonb NOT NULL,
	"semaforo" text,
	"lectura_ia" jsonb,
	"computed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "match_results_applicant_unique" UNIQUE("applicant_id")
);
--> statement-breakpoint
CREATE TABLE "perfiles_ideales_consolidados" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"proceso_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"data" jsonb NOT NULL,
	"consolidado_por_email" text,
	"consolidado_at" timestamp with time zone,
	"historial" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "perfiles_consolidados_proceso_unique" UNIQUE("proceso_id")
);
--> statement-breakpoint
CREATE TABLE "perfiles_ideales_individuales" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"proceso_id" uuid NOT NULL,
	"admin_email" text NOT NULL,
	"data" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "perfiles_individuales_proceso_admin_unique" UNIQUE("proceso_id","admin_email")
);
--> statement-breakpoint
CREATE TABLE "procesos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"cargo" text NOT NULL,
	"token" text NOT NULL,
	"estado" text DEFAULT 'abierto' NOT NULL,
	"fecha_apertura" timestamp with time zone DEFAULT now() NOT NULL,
	"fecha_cierre" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "procesos_token_unique" UNIQUE("token")
);
--> statement-breakpoint
ALTER TABLE "applicants" DROP CONSTRAINT "applicants_email_unique";--> statement-breakpoint
ALTER TABLE "applicants" ADD COLUMN "proceso_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "applicants" ADD COLUMN "estado_manual" text DEFAULT 'pendiente' NOT NULL;--> statement-breakpoint
ALTER TABLE "decision_notes" ADD CONSTRAINT "decision_notes_applicant_id_applicants_id_fk" FOREIGN KEY ("applicant_id") REFERENCES "public"."applicants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_results" ADD CONSTRAINT "match_results_applicant_id_applicants_id_fk" FOREIGN KEY ("applicant_id") REFERENCES "public"."applicants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_results" ADD CONSTRAINT "match_results_proceso_id_procesos_id_fk" FOREIGN KEY ("proceso_id") REFERENCES "public"."procesos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perfiles_ideales_consolidados" ADD CONSTRAINT "perfiles_ideales_consolidados_proceso_id_procesos_id_fk" FOREIGN KEY ("proceso_id") REFERENCES "public"."procesos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perfiles_ideales_individuales" ADD CONSTRAINT "perfiles_ideales_individuales_proceso_id_procesos_id_fk" FOREIGN KEY ("proceso_id") REFERENCES "public"."procesos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applicants" ADD CONSTRAINT "applicants_proceso_id_procesos_id_fk" FOREIGN KEY ("proceso_id") REFERENCES "public"."procesos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applicants" ADD CONSTRAINT "applicants_proceso_email_unique" UNIQUE("proceso_id","email");
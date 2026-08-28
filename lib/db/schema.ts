import { pgTable, uuid, text, timestamp, jsonb, unique, integer, numeric } from "drizzle-orm/pg-core";

export const GENERAL_PROCESO_TOKEN = "general";

export const procesos = pgTable("procesos", {
  id: uuid("id").primaryKey().defaultRandom(),
  nombre: text("nombre").notNull(),
  cargo: text("cargo").notNull(),
  briefTalento: text("brief_talento"),
  token: text("token").notNull().unique(),
  estado: text("estado").notNull().default("abierto"), // borrador | abierto | cerrado
  fechaApertura: timestamp("fecha_apertura", { withTimezone: true }).notNull().defaultNow(),
  fechaCierre: timestamp("fecha_cierre", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const applicants = pgTable(
  "applicants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    procesoId: uuid("proceso_id")
      .notNull()
      .references(() => procesos.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    name: text("name"),
    image: text("image"),
    estadoManual: text("estado_manual").notNull().default("pendiente"), // pendiente | entrevistar | descartado | finalista | contratado
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("applicants_proceso_email_unique").on(table.procesoId, table.email)]
);

export const responses = pgTable(
  "responses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    applicantId: uuid("applicant_id")
      .notNull()
      .references(() => applicants.id, { onDelete: "cascade" }),
    cvPathname: text("cv_pathname").notNull(),
    cvFilename: text("cv_filename").notNull(),
    answers: jsonb("answers").notNull(),
    scores: jsonb("scores").notNull(),
    exerciseAnswers: jsonb("exercise_answers").notNull(),
    exerciseResults: jsonb("exercise_results").notNull(),
    competencyScores: jsonb("competency_scores").notNull(),
    competencyReport: jsonb("competency_report").notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
    reportSentAt: timestamp("report_sent_at", { withTimezone: true }),
  },
  (table) => [unique("responses_applicant_id_unique").on(table.applicantId)]
);

export const perfilesIdealesIndividuales = pgTable(
  "perfiles_ideales_individuales",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    procesoId: uuid("proceso_id")
      .notNull()
      .references(() => procesos.id, { onDelete: "cascade" }),
    adminEmail: text("admin_email").notNull(),
    data: jsonb("data").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("perfiles_individuales_proceso_admin_unique").on(table.procesoId, table.adminEmail)]
);

export const perfilesIdealesConsolidados = pgTable(
  "perfiles_ideales_consolidados",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    procesoId: uuid("proceso_id")
      .notNull()
      .references(() => procesos.id, { onDelete: "cascade" }),
    version: integer("version").notNull().default(1),
    data: jsonb("data").notNull(),
    consolidadoPorEmail: text("consolidado_por_email"),
    consolidadoAt: timestamp("consolidado_at", { withTimezone: true }),
    historial: jsonb("historial").notNull().default([]),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("perfiles_consolidados_proceso_unique").on(table.procesoId)]
);

export const matchResults = pgTable(
  "match_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    applicantId: uuid("applicant_id")
      .notNull()
      .references(() => applicants.id, { onDelete: "cascade" }),
    procesoId: uuid("proceso_id")
      .notNull()
      .references(() => procesos.id, { onDelete: "cascade" }),
    perfilVersion: integer("perfil_version"),
    matchGlobal: numeric("match_global", { precision: 5, scale: 2 }),
    subpuntajes: jsonb("subpuntajes"),
    estado: jsonb("estado"),
    semaforo: text("semaforo"),
    lecturaIA: jsonb("lectura_ia"),
    briefMatch: jsonb("brief_match"),
    computedAt: timestamp("computed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("match_results_applicant_unique").on(table.applicantId)]
);

export const decisionNotes = pgTable("decision_notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  applicantId: uuid("applicant_id")
    .notNull()
    .references(() => applicants.id, { onDelete: "cascade" }),
  autorEmail: text("autor_email").notNull(),
  texto: text("texto").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Proceso = typeof procesos.$inferSelect;
export type Applicant = typeof applicants.$inferSelect;
export type Response = typeof responses.$inferSelect;
export type NewResponse = typeof responses.$inferInsert;
export type PerfilIdealIndividual = typeof perfilesIdealesIndividuales.$inferSelect;
export type PerfilIdealConsolidado = typeof perfilesIdealesConsolidados.$inferSelect;
export type MatchResult = typeof matchResults.$inferSelect;
export type DecisionNote = typeof decisionNotes.$inferSelect;

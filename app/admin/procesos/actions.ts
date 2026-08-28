"use server";

import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { procesos, perfilesIdealesIndividuales, perfilesIdealesConsolidados, applicants, responses, decisionNotes } from "@/lib/db/schema";
import { PerfilIdealData } from "@/lib/match/types";
import { consolidarPerfiles } from "@/lib/match/consolidacion";
import { calcularYGuardarMatch } from "@/lib/match/compute";
import { Answers } from "@/lib/scoring";
import { Competencia } from "@/lib/exercises/types";

async function requireAdmin(): Promise<string> {
  const session = await auth();
  if (!session?.user?.isAdmin || !session.user.email) {
    throw new Error("No autorizado");
  }
  return session.user.email.toLowerCase();
}

export async function crearProceso(formData: FormData) {
  await requireAdmin();
  const nombre = String(formData.get("nombre") ?? "").trim();
  const cargo = String(formData.get("cargo") ?? "").trim();
  const briefTalento = String(formData.get("brief") ?? "").trim() || null;
  if (!nombre || !cargo) throw new Error("Falta nombre o cargo");

  const token = randomBytes(6).toString("hex");
  const [creado] = await db.insert(procesos).values({ nombre, cargo, briefTalento, token, estado: "borrador" }).returning();
  revalidatePath("/admin/procesos");
  redirect(`/admin/procesos/${creado.id}`);
}

export async function actualizarBrief(procesoId: string, brief: string) {
  await requireAdmin();
  await db
    .update(procesos)
    .set({ briefTalento: brief.trim() || null })
    .where(eq(procesos.id, procesoId));
  revalidatePath(`/admin/procesos/${procesoId}`);
}

export async function cambiarEstadoProceso(procesoId: string, estado: "borrador" | "abierto" | "cerrado") {
  await requireAdmin();
  await db
    .update(procesos)
    .set({ estado, fechaCierre: estado === "cerrado" ? new Date() : null })
    .where(eq(procesos.id, procesoId));
  revalidatePath(`/admin/procesos/${procesoId}`);
  revalidatePath("/admin/procesos");
}

async function recalcularPerfilConsolidado(procesoId: string) {
  const individuales = await db.query.perfilesIdealesIndividuales.findMany({
    where: eq(perfilesIdealesIndividuales.procesoId, procesoId),
  });

  const existente = await db.query.perfilesIdealesConsolidados.findFirst({
    where: eq(perfilesIdealesConsolidados.procesoId, procesoId),
  });

  if (existente?.consolidadoAt) return; // versión congelada: no se recalcula automáticamente

  let data: PerfilIdealData;
  if (individuales.length === 2) {
    data = consolidarPerfiles(individuales[0].data as PerfilIdealData, individuales[1].data as PerfilIdealData);
  } else if (individuales.length === 1) {
    data = individuales[0].data as PerfilIdealData;
  } else {
    return;
  }

  if (existente) {
    await db.update(perfilesIdealesConsolidados).set({ data, updatedAt: new Date() }).where(eq(perfilesIdealesConsolidados.id, existente.id));
  } else {
    await db.insert(perfilesIdealesConsolidados).values({ procesoId, data, version: 1 });
  }
}

export async function guardarPerfilIndividual(procesoId: string, data: PerfilIdealData) {
  const adminEmail = await requireAdmin();

  await db
    .insert(perfilesIdealesIndividuales)
    .values({ procesoId, adminEmail, data })
    .onConflictDoUpdate({
      target: [perfilesIdealesIndividuales.procesoId, perfilesIdealesIndividuales.adminEmail],
      set: { data, updatedAt: new Date() },
    });

  await recalcularPerfilConsolidado(procesoId);
  revalidatePath(`/admin/procesos/${procesoId}`);
}

export async function consolidarPerfilAction(procesoId: string) {
  const adminEmail = await requireAdmin();

  const actual = await db.query.perfilesIdealesConsolidados.findFirst({ where: eq(perfilesIdealesConsolidados.procesoId, procesoId) });
  if (!actual) throw new Error("No hay perfil consolidado para congelar todavía");

  const historial = Array.isArray(actual.historial) ? actual.historial : [];
  await db
    .update(perfilesIdealesConsolidados)
    .set({
      consolidadoPorEmail: adminEmail,
      consolidadoAt: new Date(),
      version: actual.version + 1,
      historial: [...historial, { version: actual.version, data: actual.data, autor: adminEmail, fecha: new Date().toISOString() }],
      updatedAt: new Date(),
    })
    .where(eq(perfilesIdealesConsolidados.id, actual.id));

  await recalcularMatchesDelProceso(procesoId);
  revalidatePath(`/admin/procesos/${procesoId}`);
}

export async function recalcularMatchesDelProceso(procesoId: string) {
  await requireAdmin();
  const filas = await db
    .select()
    .from(applicants)
    .innerJoin(responses, eq(responses.applicantId, applicants.id))
    .where(eq(applicants.procesoId, procesoId));

  for (const { applicants: applicant, responses: response } of filas) {
    await calcularYGuardarMatch({
      applicantId: applicant.id,
      procesoId,
      answers: response.answers as Answers,
      competencyScores: response.competencyScores as Record<Competencia, number | null>,
      competencyReport: response.competencyReport as {
        brecha: { competencia: Competencia; brecha: number }[];
        flags: { exerciseId: string; flag: string }[];
        pendientes: string[];
      },
    });
  }
  revalidatePath(`/admin/procesos/${procesoId}/comparativo`);
}

export async function actualizarEstadoManual(applicantId: string, estado: string) {
  await requireAdmin();
  await db.update(applicants).set({ estadoManual: estado }).where(eq(applicants.id, applicantId));
  revalidatePath("/admin");
}

export async function agregarNota(applicantId: string, procesoId: string, texto: string) {
  const adminEmail = await requireAdmin();
  if (!texto.trim()) return;
  await db.insert(decisionNotes).values({ applicantId, autorEmail: adminEmail, texto: texto.trim() });
  revalidatePath(`/admin/procesos/${procesoId}/comparativo`);
}

import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { head } from "@vercel/blob";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { applicants, responses } from "@/lib/db/schema";
import { resolveCurrentProceso } from "@/lib/db/proceso-helpers";
import { submissionSchema } from "@/lib/validation";
import { scoreAnswers } from "@/lib/scoring";
import { sendReportEmail } from "@/lib/email";
import { MARCAS } from "@/lib/questions";
import { evaluarEjercicios, agregarCompetencias, calcularBrechaAutopercepcion, generarCoherencia } from "@/lib/exercises/aggregation";
import { calcularYGuardarMatch } from "@/lib/match/compute";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Respuestas inválidas", issues: parsed.error.issues.map((i) => i.message) },
      { status: 400 }
    );
  }
  const { cv, answers, exerciseAnswers } = parsed.data;

  const cvExists = await head(cv.pathname).catch(() => null);
  if (!cvExists) {
    return NextResponse.json({ error: "No encontramos el CV subido, vuelve a intentarlo." }, { status: 400 });
  }

  const email = session.user.email.toLowerCase();
  const proceso = await resolveCurrentProceso();

  const [applicant] = await db
    .insert(applicants)
    .values({ procesoId: proceso.id, email, name: session.user.name ?? null, image: session.user.image ?? null })
    .onConflictDoUpdate({
      target: [applicants.procesoId, applicants.email],
      set: { name: session.user.name ?? null, image: session.user.image ?? null },
    })
    .returning();

  const existing = await db.query.responses.findFirst({
    where: eq(responses.applicantId, applicant.id),
  });
  if (existing) {
    return NextResponse.json({ error: "Ya enviaste tu cuestionario anteriormente." }, { status: 409 });
  }

  const report = scoreAnswers(answers);

  const marcasAnswer = answers["marcas_afinidad"];
  const contexto: Record<string, string> = {};
  if (marcasAnswer?.type === "ranking") {
    const labelFor = (key: string) => MARCAS.find((m) => m.key === key)?.label ?? key;
    contexto.marca_1 = labelFor(marcasAnswer.order[0]);
    contexto.marca_5 = labelFor(marcasAnswer.order[marcasAnswer.order.length - 1]);
  }

  const exerciseResults = await evaluarEjercicios(exerciseAnswers, contexto);
  const competencyScores = agregarCompetencias(exerciseResults);
  const brecha = calcularBrechaAutopercepcion(answers, competencyScores);
  const coherencia = await generarCoherencia(answers, exerciseAnswers);
  const flags = exerciseResults.flatMap((r) => r.flags.map((flag) => ({ exerciseId: r.exerciseId, flag })));
  const pendientes = exerciseResults.filter((r) => r.pendiente).map((r) => r.exerciseId);

  const competencyReport = { brecha, coherencia, flags, pendientes };

  const [saved] = await db
    .insert(responses)
    .values({
      applicantId: applicant.id,
      cvPathname: cv.pathname,
      cvFilename: cv.filename,
      answers,
      scores: report,
      exerciseAnswers,
      exerciseResults,
      competencyScores,
      competencyReport,
    })
    .returning();

  const match = await calcularYGuardarMatch({
    applicantId: applicant.id,
    procesoId: proceso.id,
    answers,
    competencyScores,
    competencyReport,
  });

  const { sent } = await sendReportEmail({
    applicantId: applicant.id,
    applicantName: applicant.name,
    applicantEmail: applicant.email,
    cvFilename: cv.filename,
    report,
    competencyScores,
    competencyReport,
    procesoNombre: proceso.nombre,
    match,
    submittedAt: saved.submittedAt,
  });

  if (sent) {
    await db
      .update(responses)
      .set({ reportSentAt: new Date() })
      .where(eq(responses.id, saved.id));
  }

  return NextResponse.json({ ok: true });
}

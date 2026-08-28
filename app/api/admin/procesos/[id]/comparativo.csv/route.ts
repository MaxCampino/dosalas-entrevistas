import { desc, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { applicants, responses, matchResults } from "@/lib/db/schema";
import { COMPETENCIA_LABELS, COMPETENCIAS, Competencia } from "@/lib/exercises/types";

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export async function GET(_req: Request, props: RouteContext<"/api/admin/procesos/[id]/comparativo.csv">) {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    return new Response("No autorizado", { status: 403 });
  }

  const { id } = await props.params;

  const filas = await db
    .select()
    .from(applicants)
    .innerJoin(responses, eq(responses.applicantId, applicants.id))
    .leftJoin(matchResults, eq(matchResults.applicantId, applicants.id))
    .where(eq(applicants.procesoId, id))
    .orderBy(desc(matchResults.matchGlobal));

  const headers = [
    "nombre",
    "email",
    "match_global",
    "semaforo",
    "brief_match",
    "estado_manual",
    "descartado_por_flag",
    "no_cumple_minimo",
    "evaluacion_incompleta",
    ...COMPETENCIAS.map((c) => COMPETENCIA_LABELS[c]),
    "enviado",
  ];

  const rows = filas.map(({ applicants: applicant, responses: response, match_results: match }) => {
    const estado = match?.estado as { descartadoPorFlag: boolean; noCumpleMinimo: boolean; evaluacionIncompleta: boolean } | undefined;
    const briefMatch = match?.briefMatch as { match: string } | null | undefined;
    const competencyScores = response.competencyScores as Record<Competencia, number | null>;
    return [
      applicant.name ?? "",
      applicant.email,
      match?.matchGlobal?.toString() ?? "",
      match?.semaforo ?? "",
      briefMatch?.match ?? "",
      applicant.estadoManual,
      estado?.descartadoPorFlag ? "si" : "no",
      estado?.noCumpleMinimo ? "si" : "no",
      estado?.evaluacionIncompleta ? "si" : "no",
      ...COMPETENCIAS.map((c) => competencyScores[c]?.toString() ?? ""),
      response.submittedAt.toISOString(),
    ];
  });

  const csv = [headers, ...rows].map((row) => row.map((v) => csvEscape(String(v))).join(",")).join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="comparativo-${id}.csv"`,
    },
  });
}

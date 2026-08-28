import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { matchResults, perfilesIdealesConsolidados, procesos } from "@/lib/db/schema";
import { Answers } from "@/lib/scoring";
import { MARCAS } from "@/lib/questions";
import { Competencia } from "@/lib/exercises/types";
import { calcularMatch } from "./engine";
import { PerfilIdealData } from "./types";
import { generarLecturaIndividual, generarBriefMatch } from "./ai";

type CompetencyReport = {
  brecha: { competencia: Competencia; brecha: number }[];
  flags: { exerciseId: string; flag: string }[];
  pendientes: string[];
};

export async function calcularYGuardarMatch(params: {
  applicantId: string;
  procesoId: string;
  answers: Answers;
  competencyScores: Record<Competencia, number | null>;
  competencyReport: CompetencyReport;
}): Promise<{ global: number; semaforo: string } | null> {
  const { applicantId, procesoId, answers, competencyScores, competencyReport } = params;

  const [proceso, perfilRow] = await Promise.all([
    db.query.procesos.findFirst({ where: eq(procesos.id, procesoId) }),
    db.query.perfilesIdealesConsolidados.findFirst({ where: eq(perfilesIdealesConsolidados.procesoId, procesoId) }),
  ]);
  if (!proceso) return null;

  const rankingFortalezas = answers["fortalezas_ranking"]?.type === "ranking" ? answers["fortalezas_ranking"].order : [];
  const rankingMarcasKeys = answers["marcas_afinidad"]?.type === "ranking" ? answers["marcas_afinidad"].order : [];
  const rankingPrioridades = answers["valores_trabajo"]?.type === "ranking" ? answers["valores_trabajo"].order : [];
  const justificacionMarcas =
    answers["marcas_afinidad_justificacion"]?.type === "open-text" ? answers["marcas_afinidad_justificacion"].text : null;

  let global: number | null = null;
  let semaforo: string | null = null;
  let subpuntajes: unknown = null;
  let estado: unknown = null;
  let perfilVersion: number | null = null;
  let lecturaIA = null;

  if (perfilRow) {
    const perfil = perfilRow.data as PerfilIdealData;

    const brechas = competencyReport.brecha.map((b) => Math.abs(b.brecha));
    const brechaPromedioAbsoluta = brechas.length ? brechas.reduce((a, b) => a + b, 0) / brechas.length : 0;
    const flagsPostulante = competencyReport.flags.map((f) => f.flag);
    const evaluacionIncompleta = competencyReport.pendientes.length > 0;

    const match = calcularMatch({
      perfil,
      competencyScores,
      rankingFortalezas,
      rankingMarcas: rankingMarcasKeys,
      rankingPrioridades,
      brechaPromedioAbsoluta,
      flagsPostulante,
      evaluacionIncompleta,
    });

    lecturaIA = await generarLecturaIndividual({ perfil, match });

    global = match.global;
    semaforo = match.semaforo;
    subpuntajes = { ...match.subpuntajes, detalleCompetencias: match.detalleCompetencias };
    estado = match.estado;
    perfilVersion = perfilRow.version;
  }

  let briefMatch = null;
  if (proceso.briefTalento?.trim()) {
    briefMatch = await generarBriefMatch({
      cargo: proceso.cargo,
      brief: proceso.briefTalento,
      rankingMarcas: rankingMarcasKeys.map((key, idx) => ({ label: MARCAS.find((m) => m.key === key)?.label ?? key, posicion: idx + 1 })),
      justificacionMarcas,
      rankingValoresTrabajo: rankingPrioridades,
      competencyScores,
    });
  }

  if (global === null && briefMatch === null) return null; // nada que guardar todavía

  await db
    .insert(matchResults)
    .values({
      applicantId,
      procesoId,
      perfilVersion,
      matchGlobal: global?.toString() ?? null,
      subpuntajes,
      estado,
      semaforo,
      lecturaIA,
      briefMatch,
    })
    .onConflictDoUpdate({
      target: matchResults.applicantId,
      set: {
        procesoId,
        perfilVersion,
        matchGlobal: global?.toString() ?? null,
        subpuntajes,
        estado,
        semaforo,
        lecturaIA,
        briefMatch,
        computedAt: new Date(),
      },
    });

  return global !== null && semaforo !== null ? { global, semaforo } : null;
}

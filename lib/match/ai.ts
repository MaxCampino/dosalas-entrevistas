import { generateText, Output } from "ai";
import { z } from "zod";
import { MatchResultado } from "./types";
import { PerfilIdealData } from "./types";
import { Competencia, COMPETENCIA_LABELS } from "@/lib/exercises/types";

const MODEL = "anthropic/claude-sonnet-5";

const lecturaIndividualSchema = z.object({
  resumen: z.string(),
  fortalezas_vs_perfil: z.array(z.string()).length(3),
  brechas_vs_perfil: z.array(z.string()).length(3),
  preguntas_para_entrevista: z.array(z.string()).length(3),
});

export type LecturaIndividual = z.infer<typeof lecturaIndividualSchema>;

export async function generarLecturaIndividual(params: {
  perfil: PerfilIdealData;
  match: MatchResultado;
}): Promise<LecturaIndividual | null> {
  const { perfil, match } = params;
  const deltas = match.detalleCompetencias
    .filter((d) => d.resultado !== null)
    .map((d) => `${d.competencia}: objetivo ${d.objetivo}, resultado ${d.resultado}, delta ${d.delta}`)
    .join("\n");

  const prompt = `Perfil ideal del cargo (pesos: competencias ${perfil.pesos.competencias}%, fortalezas ${perfil.pesos.fortalezas}%, marcas ${perfil.pesos.marcas}%, prioridades ${perfil.pesos.prioridades}%, brecha ${perfil.pesos.brecha}%).

Resultado del postulante:
- Match global: ${match.global}% (${match.semaforo})
- Estado: ${JSON.stringify(match.estado)}
- Deltas por competencia:\n${deltas}
- Flags penalizados: ${match.penalizacionFlags} puntos

Escribe una lectura cualitativa breve y directa para quien va a entrevistar a este postulante.`;

  try {
    const { output } = await generateText({
      model: MODEL,
      system:
        "Eres un analista de selección que ayuda a un entrevistador a preparar la conversación con un postulante, comparando su resultado contra el perfil ideal del cargo. Sé específico y accionable.",
      output: Output.object({ schema: lecturaIndividualSchema }),
      prompt,
    });
    return output;
  } catch {
    return null;
  }
}

const briefMatchSchema = z.object({
  match: z.enum(["alto", "medio", "bajo"]),
  justificacion: z.string(),
  senales_a_favor: z.array(z.string()),
  senales_en_contra: z.array(z.string()),
});

export type BriefMatchResult = z.infer<typeof briefMatchSchema>;

export async function generarBriefMatch(params: {
  cargo: string;
  brief: string;
  rankingMarcas: { label: string; posicion: number }[];
  justificacionMarcas: string | null;
  rankingValoresTrabajo: string[];
  competencyScores: Record<Competencia, number | null>;
}): Promise<BriefMatchResult | null> {
  const { cargo, brief, rankingMarcas, justificacionMarcas, rankingValoresTrabajo, competencyScores } = params;

  const marcasTexto = rankingMarcas.map((m) => `#${m.posicion} ${m.label}`).join(", ");
  const competenciasTexto = Object.entries(competencyScores)
    .filter(([, v]) => v !== null)
    .map(([c, v]) => `${COMPETENCIA_LABELS[c as Competencia]}: ${v}`)
    .join(", ");

  const prompt = `Cargo: ${cargo}

Brief del equipo de reclutamiento sobre el tipo de talento que buscan para este cargo específico (más allá del título del cargo):
"${brief}"

Datos del postulante:
- Orden de afinidad de marcas (1 = más afín, 5 = menos afín): ${marcasTexto}
- Justificación que dio de su marca más y menos afín: ${justificacionMarcas ?? "(sin justificación)"}
- Prioridades que busca en un trabajo de agencia, en orden: ${rankingValoresTrabajo.join(" > ")}
- Puntajes de competencias (1-7): ${competenciasTexto || "aún no disponibles"}

Evalúa qué tan bien este postulante calza específicamente con lo que pide el brief del equipo (no con el cargo en general). Basa tu evaluación en señales concretas de los datos entregados, no inventes información que no está.`;

  try {
    const { output } = await generateText({
      model: MODEL,
      system:
        "Eres un analista de selección que evalúa si un postulante calza con un brief cualitativo específico escrito por el equipo que contrata, más allá del cargo formal (ej. un mismo cargo puede requerir afinidad con marcas de moda o con marcas corporativas). Sé concreto y basado en evidencia.",
      output: Output.object({ schema: briefMatchSchema }),
      prompt,
    });
    return output;
  } catch {
    return null;
  }
}

const lecturaComparativaSchema = z.object({
  recomendacion: z.string(),
  complementariedades: z.string(),
  riesgos_por_postulante: z.array(z.object({ nombre: z.string(), riesgo: z.string() })),
  empates_a_resolver: z.string(),
});

export type LecturaComparativa = z.infer<typeof lecturaComparativaSchema>;

export async function generarLecturaComparativa(params: {
  candidatos: { nombre: string; match: number; semaforo: string; estado: string; deltasClave: string; lecturaResumen: string | null }[];
}): Promise<LecturaComparativa | null> {
  const top8 = params.candidatos.slice(0, 8);
  const listado = top8
    .map(
      (c) =>
        `- ${c.nombre}: match ${c.match}% (${c.semaforo}, ${c.estado}). Deltas clave: ${c.deltasClave}. Lectura: ${c.lecturaResumen ?? "sin lectura"}`
    )
    .join("\n");

  const prompt = `Estos son los postulantes de un mismo proceso, ordenados por match:\n\n${listado}\n\nCompara y da una recomendación de a quién avanzar, si hay perfiles complementarios, riesgos específicos por postulante, y qué mirar en la entrevista para desempatar entre los que tienen match similar.`;

  try {
    const { output } = await generateText({
      model: MODEL,
      system: "Eres un analista de selección que ayuda a decidir entre varios candidatos finalistas de un mismo proceso.",
      output: Output.object({ schema: lecturaComparativaSchema }),
      prompt,
    });
    return output;
  } catch {
    return null;
  }
}

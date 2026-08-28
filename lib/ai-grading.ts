import { generateText, Output } from "ai";
import { z } from "zod";
import { TextoAbiertoExercise, DeteccionExercise } from "./exercises/types";
import { scoreDeteccion } from "./exercises/scoring";

const MODEL = "anthropic/claude-sonnet-5";

const rubricResultSchema = z.object({
  puntaje: z.number().min(1).max(7),
  criterios: z.array(z.object({ nombre: z.string(), puntaje: z.number().min(1).max(7), evidencia: z.string() })),
  flags: z.array(z.string()),
  comentario: z.string(),
});

export type RubricResult = z.infer<typeof rubricResultSchema> & { pendiente: false };
export type PendingResult = { pendiente: true; motivo: string };
export type GradingResult = RubricResult | PendingResult;

async function withRetry<T>(fn: () => Promise<T>, attempts = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

const EVALUATOR_SYSTEM = `Eres un evaluador de postulantes a Gerente de Proyecto en una agencia de PR/comunicaciones (Dos Alas).
Evalúas UNA respuesta contra una rúbrica de criterios específicos, en una escala de 1 (muy débil) a 7 (excelente) por criterio.
El puntaje final es el promedio de los criterios, redondeado a un decimal.
Sé estricto y consistente: no premies respuestas largas por ser largas, ni penalices respuestas breves si son precisas.
Responde solo evaluando lo que el postulante escribió, sin inventar contexto que no esté en su respuesta.`;

export async function gradeTextoAbierto(
  exercise: TextoAbiertoExercise,
  respuestas: Record<string, string>,
  flagsPosibles?: { flag: string; cuando: string }[]
): Promise<GradingResult> {
  const camposTexto = exercise.config.campos
    .map((campo) => `### ${campo.label}\n${respuestas[campo.id]?.trim() || "(sin respuesta)"}`)
    .join("\n\n");

  const contexto = exercise.config.contexto?.map((c) => `${c.titulo}: ${c.valor}`).join("\n") ?? "";

  const flagsInstruccion = flagsPosibles?.length
    ? `\n\nFlags a marcar si corresponde:\n${flagsPosibles.map((f) => `- "${f.flag}": ${f.cuando}`).join("\n")}`
    : "";

  const prompt = `Enunciado del ejercicio:\n${exercise.enunciado}\n\n${contexto ? `Contexto adicional:\n${contexto}\n\n` : ""}Respuesta del postulante:\n${camposTexto}\n\nRúbrica (evalúa cada criterio de 1 a 7):\n${exercise.config.rubrica.map((r, i) => `${i + 1}. ${r}`).join("\n")}${flagsInstruccion}`;

  try {
    const { output } = await withRetry(() =>
      generateText({
        model: MODEL,
        system: EVALUATOR_SYSTEM,
        output: Output.object({ schema: rubricResultSchema }),
        prompt,
      })
    );
    const puntajePromedio = output.criterios.length
      ? Math.round((output.criterios.reduce((sum, c) => sum + c.puntaje, 0) / output.criterios.length) * 10) / 10
      : output.puntaje;
    return { ...output, puntaje: puntajePromedio, pendiente: false };
  } catch {
    return { pendiente: true, motivo: "Falló la evaluación automática por IA tras reintentar." };
  }
}

const deteccionResultSchema = z.object({
  errores: z.array(z.object({ indice: z.number(), detectado: z.boolean(), evidencia: z.string() })),
  inventados: z.number().min(0),
  comentario: z.string(),
});

export type DeteccionGradingResult =
  | { pendiente: false; puntaje: number; aciertos: number; inventados: number; comentario: string }
  | PendingResult;

export async function gradeDeteccion(exercise: DeteccionExercise, lineas: string[]): Promise<DeteccionGradingResult> {
  const erroresNumerados = exercise.config.erroresPlantados.map((e, i) => `${i}. ${e}`).join("\n");
  const respuesta = lineas.filter((l) => l.trim()).join("\n");

  const prompt = `Brief original con errores plantados:\n${exercise.config.brief === "(ver enunciado)" ? exercise.enunciado : exercise.config.brief}\n\nLista numerada de errores realmente plantados en el brief:\n${erroresNumerados}\n\nEsto es lo que el postulante escribió que corregiría (una línea por ítem):\n${respuesta || "(sin respuesta)"}\n\nPara cada error de la lista numerada, indica si el postulante lo detectó (aunque lo describa con otras palabras, matching semántico, no exacto). Cuenta además cuántas líneas del postulante mencionan un "error" que no está en la lista (inventado).`;

  try {
    const { output } = await withRetry(() =>
      generateText({
        model: MODEL,
        system:
          "Eres un evaluador que compara la lista de correcciones de un postulante contra una lista real de errores plantados en un texto, usando coincidencia semántica.",
        output: Output.object({ schema: deteccionResultSchema }),
        prompt,
      })
    );
    const aciertos = output.errores.filter((e) => e.detectado).length;
    const puntaje = scoreDeteccion(exercise.config.erroresPlantados.length, aciertos, output.inventados);
    return { pendiente: false, puntaje, aciertos, inventados: output.inventados, comentario: output.comentario };
  } catch {
    return { pendiente: true, motivo: "Falló la evaluación automática por IA tras reintentar." };
  }
}

const coherenciaSchema = z.object({ texto: z.string() });

export async function generarCoherenciaMotivacional(params: {
  rankingValores: string[];
  a1Resumen: string;
  a3Resumen: string;
  f1Resumen: string;
}): Promise<string | null> {
  const prompt = `Un postulante ordenó, de más a menos importante, lo que busca en un trabajo de agencia: ${params.rankingValores.join(" > ")}.

En otros ejercicios del mismo cuestionario respondió así:
- Caso de crisis con cliente: ${params.a1Resumen}
- Pregunta sobre un proyecto que salió mal por su responsabilidad: ${params.a3Resumen}
- Caso de reasignación de equipo bajo presión: ${params.f1Resumen}

Escribe un párrafo breve (máximo 3 líneas) que contraste lo que el postulante dice priorizar en un trabajo con lo que sus respuestas en situaciones concretas realmente revelan. Sé específico y directo, sin relleno. Si no hay contradicción clara, dilo también.`;

  try {
    const { output } = await withRetry(() =>
      generateText({
        model: MODEL,
        system: "Eres un analista de selección de personal que busca coherencia (o falta de ella) entre lo que alguien dice valorar y cómo actúa.",
        output: Output.object({ schema: coherenciaSchema }),
        prompt,
      })
    );
    return output.texto;
  } catch {
    return null;
  }
}

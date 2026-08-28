import { EXERCISES } from "./data";
import { Competencia, COMPETENCIAS, Exercise } from "./types";
import { ExerciseAnswer, ExerciseAnswers } from "./answers";
import {
  scoreRankingConDelegacion,
  scoreLikert,
  scoreOpcionMultiple,
  scoreJuicioSituacional,
} from "./scoring";
import { gradeTextoAbierto, gradeDeteccion, generarCoherenciaMotivacional, GradingResult } from "../ai-grading";
import { Answers } from "../scoring";
import { renderEnunciado } from "./template";

export { renderEnunciado };

export type ExerciseResult = {
  exerciseId: string;
  puntaje: number | null;
  pendiente: boolean;
  manual: boolean;
  detalle: unknown;
  flags: string[];
};

const A3_FLAGS = [{ flag: "responsabilidad_evasiva", cuando: "el relato disfraza como propio un fracaso que en realidad fue de otra persona o de factores externos" }];
const G1_FLAGS = [{ flag: "requiere_presupuesto", cuando: "la idea en realidad necesita presupuesto adicional pese a la restricción del enunciado" }];

async function evaluarUnaParteTexto(
  exercise: Extract<Exercise, { tipo: "texto_abierto" }>,
  valores: Record<string, string>
): Promise<GradingResult> {
  const flagsPosibles = exercise.id === "A3" ? A3_FLAGS : exercise.id === "G1" ? G1_FLAGS : undefined;
  return gradeTextoAbierto(exercise, valores, flagsPosibles);
}

function gradingResultToExerciseResult(exerciseId: string, result: GradingResult): ExerciseResult {
  if (result.pendiente) {
    return { exerciseId, puntaje: null, pendiente: true, manual: false, detalle: { motivo: result.motivo }, flags: [] };
  }
  return {
    exerciseId,
    puntaje: result.puntaje,
    pendiente: false,
    manual: false,
    detalle: { criterios: result.criterios, comentario: result.comentario },
    flags: result.flags,
  };
}

export async function evaluarEjercicios(
  exerciseAnswers: ExerciseAnswers,
  contexto: Record<string, string>
): Promise<ExerciseResult[]> {
  const resultados: ExerciseResult[] = [];

  for (const exercise of EXERCISES) {
    const answer = exerciseAnswers[exercise.id];

    if (exercise.tipo === "ranking") {
      if (!answer || answer.tipo !== "ranking") {
        resultados.push({ exerciseId: exercise.id, puntaje: null, pendiente: true, manual: false, detalle: null, flags: [] });
        continue;
      }
      const { puntaje, tau, ajusteDelegacion } = scoreRankingConDelegacion(exercise.config, answer);
      resultados.push({ exerciseId: exercise.id, puntaje, pendiente: false, manual: false, detalle: { tau, ajusteDelegacion }, flags: [] });
      continue;
    }

    if (exercise.tipo === "likert") {
      if (!answer || answer.tipo !== "likert") {
        resultados.push({ exerciseId: exercise.id, puntaje: null, pendiente: true, manual: false, detalle: null, flags: [] });
        continue;
      }
      const puntaje = scoreLikert(exercise.config.items, exercise.config.scaleMin, exercise.config.scaleMax, answer.ratings);
      resultados.push({ exerciseId: exercise.id, puntaje, pendiente: false, manual: false, detalle: null, flags: [] });
      continue;
    }

    if (exercise.tipo === "opcion_multiple") {
      if (!answer || answer.tipo !== "opcion_multiple") {
        resultados.push({ exerciseId: exercise.id, puntaje: null, pendiente: true, manual: false, detalle: null, flags: [] });
        continue;
      }
      const puntaje = scoreOpcionMultiple(exercise.config.preguntas, answer.respuestas);
      resultados.push({ exerciseId: exercise.id, puntaje, pendiente: false, manual: false, detalle: null, flags: [] });
      continue;
    }

    if (exercise.tipo === "juicio_situacional") {
      if (!answer || answer.tipo !== "juicio_situacional") {
        resultados.push({ exerciseId: exercise.id, puntaje: null, pendiente: true, manual: false, detalle: null, flags: [] });
        continue;
      }
      const puntaje = scoreJuicioSituacional(exercise.config.escenarios, answer.respuestas);
      resultados.push({ exerciseId: exercise.id, puntaje, pendiente: false, manual: false, detalle: null, flags: [] });
      continue;
    }

    if (exercise.tipo === "texto_abierto") {
      if (!answer || answer.tipo !== "texto_abierto") {
        resultados.push({ exerciseId: exercise.id, puntaje: null, pendiente: true, manual: false, detalle: null, flags: [] });
        continue;
      }
      const exerciseConEnunciado = { ...exercise, enunciado: renderEnunciado(exercise.enunciado, contexto) };
      const result = await evaluarUnaParteTexto(exerciseConEnunciado, answer.valores);
      resultados.push(gradingResultToExerciseResult(exercise.id, result));
      continue;
    }

    if (exercise.tipo === "deteccion") {
      if (!answer || answer.tipo !== "deteccion") {
        resultados.push({ exerciseId: exercise.id, puntaje: null, pendiente: true, manual: false, detalle: null, flags: [] });
        continue;
      }
      const result = await gradeDeteccion(exercise, answer.lineas);
      if (result.pendiente) {
        resultados.push({ exerciseId: exercise.id, puntaje: null, pendiente: true, manual: false, detalle: { motivo: result.motivo }, flags: [] });
      } else {
        resultados.push({
          exerciseId: exercise.id,
          puntaje: result.puntaje,
          pendiente: false,
          manual: false,
          detalle: { aciertos: result.aciertos, inventados: result.inventados, comentario: result.comentario },
          flags: [],
        });
      }
      continue;
    }

    if (exercise.tipo === "upload") {
      resultados.push({
        exerciseId: exercise.id,
        puntaje: null,
        pendiente: false,
        manual: true,
        detalle: { enlace: answer && answer.tipo === "upload" ? answer.enlace : null },
        flags: [],
      });
      continue;
    }

    if (exercise.tipo === "compuesto") {
      if (!answer || answer.tipo !== "compuesto") {
        resultados.push({ exerciseId: exercise.id, puntaje: null, pendiente: true, manual: false, detalle: null, flags: [] });
        continue;
      }
      const puntajesPartes: number[] = [];
      const detallePartes: Record<string, unknown> = {};
      let flags: string[] = [];
      let algunaPendiente = false;

      for (const { id, parte } of exercise.partes) {
        const respuestaParte = answer.partes[id];
        if (parte.tipo === "likert" && respuestaParte?.tipo === "likert") {
          const puntaje = scoreLikert(parte.config.items, parte.config.scaleMin, parte.config.scaleMax, respuestaParte.ratings);
          puntajesPartes.push(puntaje);
          detallePartes[id] = { puntaje };
        } else if (parte.tipo === "opcion_multiple" && respuestaParte?.tipo === "opcion_multiple") {
          const puntaje = scoreOpcionMultiple(parte.config.preguntas, respuestaParte.respuestas);
          puntajesPartes.push(puntaje);
          detallePartes[id] = { puntaje };
        } else if (parte.tipo === "texto_abierto" && respuestaParte?.tipo === "texto_abierto") {
          const exerciseParte = {
            ...exercise,
            tipo: "texto_abierto" as const,
            evaluacion: "ia" as const,
            enunciado: renderEnunciado(exercise.enunciado, contexto),
            config: parte.config,
          };
          const result = await evaluarUnaParteTexto(exerciseParte, respuestaParte.valores);
          if (result.pendiente) {
            algunaPendiente = true;
            detallePartes[id] = { pendiente: true, motivo: result.motivo };
          } else {
            puntajesPartes.push(result.puntaje);
            flags = [...flags, ...result.flags];
            detallePartes[id] = { puntaje: result.puntaje, comentario: result.comentario };
          }
        } else {
          algunaPendiente = true;
          detallePartes[id] = { pendiente: true, motivo: "Falta respuesta" };
        }
      }

      const puntaje = puntajesPartes.length ? puntajesPartes.reduce((a, b) => a + b, 0) / puntajesPartes.length : null;
      resultados.push({
        exerciseId: exercise.id,
        puntaje,
        pendiente: algunaPendiente && puntajesPartes.length === 0,
        manual: false,
        detalle: detallePartes,
        flags,
      });
      continue;
    }
  }

  return resultados;
}

export function agregarCompetencias(resultados: ExerciseResult[]): Record<Competencia, number | null> {
  const acumulado: Record<Competencia, { sumaPonderada: number; sumaPesos: number }> = Object.fromEntries(
    COMPETENCIAS.map((c) => [c, { sumaPonderada: 0, sumaPesos: 0 }])
  ) as Record<Competencia, { sumaPonderada: number; sumaPesos: number }>;

  for (const exercise of EXERCISES) {
    const resultado = resultados.find((r) => r.exerciseId === exercise.id);
    if (!resultado || resultado.puntaje === null) continue;
    for (const { competencia, peso } of exercise.competencias) {
      acumulado[competencia].sumaPonderada += resultado.puntaje * peso;
      acumulado[competencia].sumaPesos += peso;
    }
  }

  const scores = {} as Record<Competencia, number | null>;
  for (const competencia of COMPETENCIAS) {
    const { sumaPonderada, sumaPesos } = acumulado[competencia];
    scores[competencia] = sumaPesos > 0 ? Math.round((sumaPonderada / sumaPesos) * 10) / 10 : null;
  }
  return scores;
}

const MAPA_AUTOPERCEPCION: { itemKey: string; competencias: Competencia[] }[] = [
  { itemKey: "a", competencias: ["cliente"] },
  { itemKey: "b", competencias: ["criterio"] },
  { itemKey: "c", competencias: ["criterio"] },
  { itemKey: "d", competencias: ["cliente", "equipos"] },
  { itemKey: "e", competencias: ["lenguaje"] },
  { itemKey: "f", competencias: ["resiliencia", "criterio"] },
];

export type BrechaCompetencia = { competencia: Competencia; autopercepcion: number; obtenido: number; brecha: number; destacar: boolean };

export function calcularBrechaAutopercepcion(
  answers: Answers,
  competencyScores: Record<Competencia, number | null>
): BrechaCompetencia[] {
  const autoeval = answers["fortalezas_autoeval"];
  if (!autoeval || autoeval.type !== "self-rating") return [];

  const valoresPorCompetencia: Record<Competencia, number[]> = Object.fromEntries(
    COMPETENCIAS.map((c) => [c, [] as number[]])
  ) as Record<Competencia, number[]>;

  for (const { itemKey, competencias } of MAPA_AUTOPERCEPCION) {
    const valor = autoeval.ratings[itemKey];
    if (valor === undefined) continue;
    for (const competencia of competencias) {
      valoresPorCompetencia[competencia].push(valor);
    }
  }

  const brechas: BrechaCompetencia[] = [];
  for (const competencia of COMPETENCIAS) {
    const valores = valoresPorCompetencia[competencia];
    const obtenido = competencyScores[competencia];
    if (valores.length === 0 || obtenido === null) continue;
    const autopercepcion = Math.round((valores.reduce((a, b) => a + b, 0) / valores.length) * 10) / 10;
    const brecha = Math.round((autopercepcion - obtenido) * 10) / 10;
    brechas.push({ competencia, autopercepcion, obtenido, brecha, destacar: Math.abs(brecha) >= 2 });
  }
  return brechas;
}

export async function generarCoherencia(answers: Answers, exerciseAnswers: ExerciseAnswers): Promise<string | null> {
  const valores = answers["valores_trabajo"];
  if (!valores || valores.type !== "ranking") return null;

  const valoresTrabajoLabels: Record<string, string> = {
    a: "Poner en práctica el máximo de mis potencialidades",
    b: "Aprender de distintas industrias y ser consultor experto",
    c: "Un ambiente laboral súper positivo",
    d: "Una plataforma que lance mi carrera",
    e: "Aportar a la sociedad a través de mis clientes",
  };

  const a1 = exerciseAnswers["A1"];
  const a3 = exerciseAnswers["A3"];
  const f1 = exerciseAnswers["F1"];

  const a1Resumen = a1?.tipo === "texto_abierto" ? (a1.valores["mensaje_cliente"] ?? "") : "";
  const a3Resumen = a3?.tipo === "compuesto" && a3.partes["conductual"]?.tipo === "texto_abierto" ? (a3.partes["conductual"].valores["relato"] ?? "") : "";
  const f1Resumen = f1?.tipo === "texto_abierto" ? (f1.valores["asignacion"] ?? "") : "";

  if (!a1Resumen && !a3Resumen && !f1Resumen) return null;

  return generarCoherenciaMotivacional({
    rankingValores: valores.order.map((k) => valoresTrabajoLabels[k] ?? k),
    a1Resumen,
    a3Resumen,
    f1Resumen,
  });
}

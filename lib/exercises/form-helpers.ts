import { CompuestoParte, Exercise } from "./types";
import { ExerciseAnswer, CompuestoParteAnswer } from "./answers";

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function initialParteAnswer(parte: CompuestoParte): CompuestoParteAnswer {
  if (parte.tipo === "likert") return { tipo: "likert", ratings: {} };
  if (parte.tipo === "opcion_multiple") return { tipo: "opcion_multiple", respuestas: {} };
  return { tipo: "texto_abierto", valores: {} };
}

export function initialExerciseAnswer(exercise: Exercise): ExerciseAnswer {
  switch (exercise.tipo) {
    case "ranking":
      return { tipo: "ranking", order: exercise.config.items.map((i) => i.id), delegados: [] };
    case "likert":
      return { tipo: "likert", ratings: {} };
    case "opcion_multiple":
      return { tipo: "opcion_multiple", respuestas: {} };
    case "juicio_situacional":
      return { tipo: "juicio_situacional", respuestas: {} };
    case "texto_abierto":
      return { tipo: "texto_abierto", valores: {} };
    case "deteccion":
      return { tipo: "deteccion", lineas: [] };
    case "upload":
      return { tipo: "upload", enlace: null };
    case "compuesto":
      return {
        tipo: "compuesto",
        partes: Object.fromEntries(exercise.partes.map(({ id, parte }) => [id, initialParteAnswer(parte)])),
      };
  }
}

function textoAbiertoCompleto(campos: { id: string; maxPalabras?: number }[], valores: Record<string, string>): boolean {
  return campos.every((campo) => {
    const valor = valores[campo.id];
    if (!valor || !valor.trim()) return false;
    if (campo.maxPalabras && countWords(valor) > campo.maxPalabras) return false;
    return true;
  });
}

export function isExerciseComplete(exercise: Exercise, answer: ExerciseAnswer): boolean {
  if (exercise.tipo === "ranking" && answer.tipo === "ranking") {
    return answer.order.length === exercise.config.items.length;
  }
  if (exercise.tipo === "likert" && answer.tipo === "likert") {
    return exercise.config.items.every((i) => answer.ratings[i.id] !== undefined);
  }
  if (exercise.tipo === "opcion_multiple" && answer.tipo === "opcion_multiple") {
    return exercise.config.preguntas.every((p) => answer.respuestas[p.id] !== undefined);
  }
  if (exercise.tipo === "juicio_situacional" && answer.tipo === "juicio_situacional") {
    return exercise.config.escenarios.every((e) => {
      const r = answer.respuestas[e.id];
      return r && r.mejor !== r.peor && r.mejor >= 0 && r.peor >= 0;
    });
  }
  if (exercise.tipo === "texto_abierto" && answer.tipo === "texto_abierto") {
    return textoAbiertoCompleto(exercise.config.campos, answer.valores);
  }
  if (exercise.tipo === "deteccion" && answer.tipo === "deteccion") {
    return answer.lineas.some((l) => l.trim().length > 0);
  }
  if (exercise.tipo === "upload") {
    return true; // siempre opcional
  }
  if (exercise.tipo === "compuesto" && answer.tipo === "compuesto") {
    return exercise.partes.every(({ id, parte }) => {
      const respuesta = answer.partes[id];
      if (parte.tipo === "likert" && respuesta?.tipo === "likert") {
        return parte.config.items.every((i) => respuesta.ratings[i.id] !== undefined);
      }
      if (parte.tipo === "opcion_multiple" && respuesta?.tipo === "opcion_multiple") {
        return parte.config.preguntas.every((p) => respuesta.respuestas[p.id] !== undefined);
      }
      if (parte.tipo === "texto_abierto" && respuesta?.tipo === "texto_abierto") {
        return textoAbiertoCompleto(parte.config.campos, respuesta.valores);
      }
      return false;
    });
  }
  return false;
}

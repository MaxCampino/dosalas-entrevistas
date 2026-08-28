import { z } from "zod";
import { EXERCISES } from "./data";
import { Exercise } from "./types";

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

const rankingAnswerSchema = z.object({ tipo: z.literal("ranking"), order: z.array(z.number()), delegados: z.array(z.number()) });
const likertAnswerSchema = z.object({ tipo: z.literal("likert"), ratings: z.record(z.string(), z.number()) });
const opcionMultipleAnswerSchema = z.object({ tipo: z.literal("opcion_multiple"), respuestas: z.record(z.string(), z.number()) });
const juicioSituacionalAnswerSchema = z.object({
  tipo: z.literal("juicio_situacional"),
  respuestas: z.record(z.string(), z.object({ mejor: z.number(), peor: z.number() })),
});
const textoAbiertoAnswerSchema = z.object({ tipo: z.literal("texto_abierto"), valores: z.record(z.string(), z.string()) });
const deteccionAnswerSchema = z.object({ tipo: z.literal("deteccion"), lineas: z.array(z.string()) });
const uploadAnswerSchema = z.object({ tipo: z.literal("upload"), enlace: z.string().nullable() });
const compuestoParteAnswerSchema = z.discriminatedUnion("tipo", [likertAnswerSchema, opcionMultipleAnswerSchema, textoAbiertoAnswerSchema]);
const compuestoAnswerSchema = z.object({ tipo: z.literal("compuesto"), partes: z.record(z.string(), compuestoParteAnswerSchema) });

const exerciseAnswerSchema = z.discriminatedUnion("tipo", [
  rankingAnswerSchema,
  likertAnswerSchema,
  opcionMultipleAnswerSchema,
  juicioSituacionalAnswerSchema,
  textoAbiertoAnswerSchema,
  deteccionAnswerSchema,
  uploadAnswerSchema,
  compuestoAnswerSchema,
]);

function validarTextoAbierto(campos: { id: string; label: string; maxPalabras?: number }[], valores: Record<string, string>, path: (string | number)[], ctx: z.RefinementCtx) {
  for (const campo of campos) {
    const valor = valores[campo.id];
    if (!valor || !valor.trim()) {
      ctx.addIssue({ code: "custom", message: `Falta responder: ${campo.label}`, path });
      continue;
    }
    if (campo.maxPalabras && countWords(valor) > campo.maxPalabras) {
      ctx.addIssue({ code: "custom", message: `“${campo.label}” supera el máximo de ${campo.maxPalabras} palabras`, path });
    }
  }
}

function validarUnaRespuesta(exercise: Exercise, answer: z.infer<typeof exerciseAnswerSchema> | undefined, ctx: z.RefinementCtx, path: (string | number)[]) {
  if (!answer) {
    ctx.addIssue({ code: "custom", message: `Falta responder: ${exercise.titulo}`, path });
    return;
  }

  if (exercise.tipo === "ranking" && answer.tipo === "ranking") {
    const expected = new Set(exercise.config.items.map((i) => i.id));
    const got = new Set(answer.order);
    if (expected.size !== got.size || [...expected].some((id) => !got.has(id))) {
      ctx.addIssue({ code: "custom", message: `Orden incompleto en: ${exercise.titulo}`, path });
    }
    return;
  }

  if (exercise.tipo === "likert" && answer.tipo === "likert") {
    for (const item of exercise.config.items) {
      const v = answer.ratings[item.id];
      if (v === undefined || v < exercise.config.scaleMin || v > exercise.config.scaleMax) {
        ctx.addIssue({ code: "custom", message: `Falta responder una afirmación en: ${exercise.titulo}`, path });
      }
    }
    return;
  }

  if (exercise.tipo === "opcion_multiple" && answer.tipo === "opcion_multiple") {
    for (const pregunta of exercise.config.preguntas) {
      if (answer.respuestas[pregunta.id] === undefined) {
        ctx.addIssue({ code: "custom", message: `Falta responder una pregunta en: ${exercise.titulo}`, path });
      }
    }
    return;
  }

  if (exercise.tipo === "juicio_situacional" && answer.tipo === "juicio_situacional") {
    for (const escenario of exercise.config.escenarios) {
      const r = answer.respuestas[escenario.id];
      if (!r || r.mejor === r.peor) {
        ctx.addIssue({ code: "custom", message: `Falta completar un escenario en: ${exercise.titulo}`, path });
      }
    }
    return;
  }

  if (exercise.tipo === "texto_abierto" && answer.tipo === "texto_abierto") {
    validarTextoAbierto(exercise.config.campos, answer.valores, path, ctx);
    return;
  }

  if (exercise.tipo === "deteccion" && answer.tipo === "deteccion") {
    if (answer.lineas.length > exercise.config.maxLineas) {
      ctx.addIssue({ code: "custom", message: `Demasiadas líneas en: ${exercise.titulo}`, path });
    }
    return;
  }

  if (exercise.tipo === "upload") {
    return; // opcional, sin requisitos
  }

  if (exercise.tipo === "compuesto" && answer.tipo === "compuesto") {
    for (const { id, parte } of exercise.partes) {
      const respuestaParte = answer.partes[id];
      if (parte.tipo === "likert") {
        if (respuestaParte?.tipo !== "likert") {
          ctx.addIssue({ code: "custom", message: `Falta responder en: ${exercise.titulo}`, path });
          continue;
        }
        for (const item of parte.config.items) {
          const v = respuestaParte.ratings[item.id];
          if (v === undefined || v < parte.config.scaleMin || v > parte.config.scaleMax) {
            ctx.addIssue({ code: "custom", message: `Falta responder una afirmación en: ${exercise.titulo}`, path });
          }
        }
      } else if (parte.tipo === "opcion_multiple") {
        if (respuestaParte?.tipo !== "opcion_multiple") {
          ctx.addIssue({ code: "custom", message: `Falta responder en: ${exercise.titulo}`, path });
          continue;
        }
        for (const pregunta of parte.config.preguntas) {
          if (respuestaParte.respuestas[pregunta.id] === undefined) {
            ctx.addIssue({ code: "custom", message: `Falta responder una pregunta en: ${exercise.titulo}`, path });
          }
        }
      } else if (parte.tipo === "texto_abierto") {
        if (respuestaParte?.tipo !== "texto_abierto") {
          ctx.addIssue({ code: "custom", message: `Falta responder en: ${exercise.titulo}`, path });
          continue;
        }
        validarTextoAbierto(parte.config.campos, respuestaParte.valores, path, ctx);
      }
    }
    return;
  }

  ctx.addIssue({ code: "custom", message: `Tipo de respuesta inválido en: ${exercise.titulo}`, path });
}

export const exerciseAnswersSchema = z.record(z.string(), exerciseAnswerSchema).superRefine((exerciseAnswers, ctx) => {
  for (const exercise of EXERCISES) {
    if (exercise.tipo === "upload" && exercise.config.opcional) continue;
    validarUnaRespuesta(exercise, exerciseAnswers[exercise.id], ctx, [exercise.id]);
  }
});

import { z } from "zod";
import { SECTIONS } from "./questions";
import { exerciseAnswersSchema } from "./exercises/validation";

const rankingAnswer = z.object({ type: z.literal("ranking"), order: z.array(z.string()).min(1) });
const selfRatingAnswer = z.object({
  type: z.literal("self-rating"),
  ratings: z.record(z.string(), z.number().int().min(1).max(7)),
});
const likertAnswer = z.object({
  type: z.literal("likert"),
  ratings: z.record(z.string(), z.number().int().min(1).max(7)),
});
const scenarioAnswer = z.object({ type: z.literal("scenario"), text: z.string().min(1) });
const openTextAnswer = z.object({ type: z.literal("open-text"), text: z.string().min(1) });

const answerValue = z.discriminatedUnion("type", [
  rankingAnswer,
  selfRatingAnswer,
  likertAnswer,
  scenarioAnswer,
  openTextAnswer,
]);

export const cvSchema = z.object({
  pathname: z.string().regex(/^cv\/[a-f0-9-]+\.pdf$/, "Ruta de archivo inválida"),
  filename: z.string().min(1).max(200),
});

export const answersSchema = z
  .record(z.string(), answerValue)
  .superRefine((answers, ctx) => {
    for (const section of SECTIONS) {
      const answer = answers[section.id];
      if (!answer) {
        ctx.addIssue({ code: "custom", message: `Falta responder: ${section.title}` });
        continue;
      }
      if (answer.type !== section.type) {
        ctx.addIssue({ code: "custom", message: `Tipo inválido para: ${section.title}` });
        continue;
      }
      if (section.type === "ranking" && answer.type === "ranking") {
        const expected = new Set(section.items.map((i) => i.key));
        const got = new Set(answer.order);
        if (expected.size !== got.size || [...expected].some((k) => !got.has(k))) {
          ctx.addIssue({ code: "custom", message: `Orden incompleto en: ${section.title}` });
        }
      }
      if (section.type === "self-rating" && answer.type === "self-rating") {
        for (const item of section.items) {
          if (answer.ratings[item.key] === undefined) {
            ctx.addIssue({ code: "custom", message: `Falta autoevaluar: ${item.label}` });
          }
        }
      }
      if (section.type === "likert" && answer.type === "likert") {
        for (const item of section.statements) {
          if (answer.ratings[item.key] === undefined) {
            ctx.addIssue({ code: "custom", message: `Falta responder: ${item.label}` });
          }
        }
      }
      if ((section.type === "scenario" || section.type === "open-text") && (answer.type === "scenario" || answer.type === "open-text")) {
        const minLength = section.minLength ?? 1;
        if (answer.text.trim().length < minLength) {
          ctx.addIssue({
            code: "custom",
            message: `Respuesta muy corta en: ${section.title} (mínimo ${minLength} caracteres)`,
          });
        }
      }
    }
  });

export const submissionSchema = z.object({
  cv: cvSchema,
  answers: answersSchema,
  exerciseAnswers: exerciseAnswersSchema,
});

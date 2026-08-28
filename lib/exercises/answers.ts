export type RankingAnswer = { tipo: "ranking"; order: number[]; delegados: number[] };
export type LikertAnswer = { tipo: "likert"; ratings: Record<string, number> };
export type OpcionMultipleAnswer = { tipo: "opcion_multiple"; respuestas: Record<string, number> };
export type JuicioSituacionalAnswer = {
  tipo: "juicio_situacional";
  respuestas: Record<string, { mejor: number; peor: number }>;
};
export type TextoAbiertoAnswer = { tipo: "texto_abierto"; valores: Record<string, string> };
export type DeteccionAnswer = { tipo: "deteccion"; lineas: string[] };
export type UploadAnswer = { tipo: "upload"; enlace: string | null };
export type CompuestoParteAnswer = LikertAnswer | OpcionMultipleAnswer | TextoAbiertoAnswer;
export type CompuestoAnswer = { tipo: "compuesto"; partes: Record<string, CompuestoParteAnswer> };

export type ExerciseAnswer =
  | RankingAnswer
  | LikertAnswer
  | OpcionMultipleAnswer
  | JuicioSituacionalAnswer
  | TextoAbiertoAnswer
  | DeteccionAnswer
  | UploadAnswer
  | CompuestoAnswer;

export type ExerciseAnswers = Record<string, ExerciseAnswer>;

export type ExerciseTiming = { segundosUsados: number; agotado: boolean };
export type ExerciseTimings = Record<string, ExerciseTiming>;

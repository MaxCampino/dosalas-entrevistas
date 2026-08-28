export const COMPETENCIAS = [
  "cliente",
  "resiliencia",
  "orden",
  "lenguaje",
  "actualidad",
  "criterio",
  "equipos",
  "creatividad",
] as const;

export type Competencia = (typeof COMPETENCIAS)[number];

export const COMPETENCIA_LABELS: Record<Competencia, string> = {
  cliente: "Manejo de cliente",
  resiliencia: "Resiliencia",
  orden: "Orden y responsabilidad",
  lenguaje: "Lenguaje y presencia",
  actualidad: "Manejo de actualidad y tendencias",
  criterio: "Pensamiento crítico y soluciones",
  equipos: "Gestión de equipos diversos",
  creatividad: "Creatividad",
};

export type CompetenciaPeso = { competencia: Competencia; peso: number };

export type Seccion = "A" | "B" | "C" | "D" | "E" | "F" | "G";

export const SECCION_LABELS: Record<Seccion, string> = {
  A: "Sección A",
  B: "Sección B",
  C: "Sección C",
  D: "Sección D",
  E: "Sección E",
  F: "Sección F",
  G: "Sección G",
};

type ExerciseBase = {
  id: string;
  orden: number;
  seccion: Seccion;
  titulo: string;
  enunciado: string;
  competencias: CompetenciaPeso[];
  editableAdmin: boolean;
};

// --- ranking (con delegación opcional) ---
export type RankingItem = { id: number; label: string };
export type RankingConfig = {
  items: RankingItem[];
  clave: number[];
  delegable: boolean;
  delegablesEsperados?: number[];
  noDelegablesEsperados?: number[];
  timeLimitSeconds?: number;
};
export type RankingExercise = ExerciseBase & {
  tipo: "ranking";
  evaluacion: "auto";
  config: RankingConfig;
};

// --- likert (con ítems invertidos) ---
export type LikertItem = { id: string; label: string; invertido: boolean };
export type LikertConfig = { items: LikertItem[]; scaleMin: number; scaleMax: number };
export type LikertExercise = ExerciseBase & {
  tipo: "likert";
  evaluacion: "auto";
  config: LikertConfig;
};

// --- opción múltiple ---
export type OpcionMultiplePregunta = {
  id: string;
  enunciado: string;
  opciones: string[];
  correcta: number;
};
export type OpcionMultipleConfig = { preguntas: OpcionMultiplePregunta[] };
export type OpcionMultipleExercise = ExerciseBase & {
  tipo: "opcion_multiple";
  evaluacion: "auto";
  config: OpcionMultipleConfig;
};

// --- juicio situacional (SJT) ---
export type JuicioEscenario = {
  id: string;
  situacion: string;
  opciones: string[];
  mejor: number;
  peor: number;
};
export type JuicioSituacionalConfig = { escenarios: JuicioEscenario[] };
export type JuicioSituacionalExercise = ExerciseBase & {
  tipo: "juicio_situacional";
  evaluacion: "auto";
  config: JuicioSituacionalConfig;
};

// --- texto abierto (evaluado por IA con rúbrica) ---
export type TextoAbiertoCampo = { id: string; label: string; maxPalabras?: number; placeholder?: string };
export type TextoAbiertoConfig = {
  campos: TextoAbiertoCampo[];
  rubrica: string[];
  contexto?: { titulo: string; valor: string }[];
  timeLimitSeconds?: number;
};
export type TextoAbiertoExercise = ExerciseBase & {
  tipo: "texto_abierto";
  evaluacion: "ia";
  config: TextoAbiertoConfig;
};

// --- detección de inconsistencias (formula auto que usa IA para el matching) ---
export type DeteccionConfig = {
  brief: string;
  erroresPlantados: string[];
  maxLineas: number;
  timeLimitSeconds?: number;
};
export type DeteccionExercise = ExerciseBase & {
  tipo: "deteccion";
  evaluacion: "auto";
  config: DeteccionConfig;
};

// --- upload (evaluación manual) ---
export type UploadConfig = {
  aceptaVideo: boolean;
  aceptaAudio: boolean;
  aceptaEnlace: boolean;
  maxDurationSeconds: number;
  maxSizeMB: number;
  opcional: boolean;
};
export type UploadExercise = ExerciseBase & {
  tipo: "upload";
  evaluacion: "manual";
  config: UploadConfig;
};

// --- compuesto: agrupa dos partes con evaluación distinta bajo un mismo ejercicio numerado ---
export type CompuestoParte =
  | { tipo: "likert"; config: LikertConfig }
  | { tipo: "opcion_multiple"; config: OpcionMultipleConfig }
  | { tipo: "texto_abierto"; config: TextoAbiertoConfig };

export type CompuestoExercise = ExerciseBase & {
  tipo: "compuesto";
  evaluacion: "mixta";
  partes: { id: string; label: string; parte: CompuestoParte }[];
};

export type Exercise =
  | RankingExercise
  | LikertExercise
  | OpcionMultipleExercise
  | JuicioSituacionalExercise
  | TextoAbiertoExercise
  | DeteccionExercise
  | UploadExercise
  | CompuestoExercise;

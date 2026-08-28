export type RankingItem = { key: string; label: string };

export type RankingSection = {
  id: string;
  type: "ranking";
  title: string;
  instructions: string;
  items: RankingItem[];
  bestLabel: string;
  worstLabel: string;
};

export type SelfRatingSection = {
  id: string;
  type: "self-rating";
  title: string;
  instructions: string;
  scaleMin: number;
  scaleMax: number;
  items: RankingItem[];
};

export type LikertSection = {
  id: string;
  type: "likert";
  title: string;
  instructions: string;
  scaleMin: number;
  scaleMax: number;
  statements: RankingItem[];
};

export type ScenarioSection = {
  id: string;
  type: "scenario";
  title: string;
  scenario: string;
  prompt: string;
  minLength?: number;
};

export type OpenTextSection = {
  id: string;
  type: "open-text";
  title: string;
  instructions: string;
  prompt: string;
  minLength?: number;
};

export type Section =
  | RankingSection
  | SelfRatingSection
  | LikertSection
  | ScenarioSection
  | OpenTextSection;

export const FORTALEZAS: RankingItem[] = [
  { key: "a", label: "Manejo de clientes" },
  { key: "b", label: "Perfilamiento de influencers" },
  { key: "c", label: "Negociación y gestión con influencers" },
  {
    key: "d",
    label:
      "PR relacional (convocatorias KOL, stakeholders, networking, gestión de alianzas y auspicios)",
  },
  { key: "e", label: "Gestión de prensa y publicaciones en medios" },
  { key: "f", label: "Asesoría en asuntos públicos y gestión de crisis" },
];

export const MARCAS: RankingItem[] = [
  { key: "dior", label: "Dior" },
  { key: "savory", label: "Savory" },
  { key: "mallplaza", label: "Mall Plaza" },
  { key: "corona", label: "Cerveza Corona" },
  { key: "santander", label: "Banco Santander" },
];

export const VALORES_TRABAJO: RankingItem[] = [
  {
    key: "a",
    label:
      "Un lugar donde poner en práctica el máximo de mis potencialidades para que las marcas y la agencia tengan notoriedad",
  },
  {
    key: "b",
    label:
      "Aprender de distintas industrias y convertirme en un asesor experto, desarrollando más la veta de consultoría de la agencia",
  },
  { key: "c", label: "Un ambiente laboral súper positivo donde sentirme cómodo/a" },
  { key: "d", label: "Una plataforma que me ayude a lanzar mi carrera profesional" },
  {
    key: "e",
    label: "Un lugar donde poder aportar a través del trabajo con mis clientes a la sociedad",
  },
];

export const SECTIONS: Section[] = [
  {
    id: "fortalezas_ranking",
    type: "ranking",
    title: "1. Fortalezas y atributos",
    instructions:
      "Ordena las siguientes fortalezas de mejor a peor según tu percepción de tu propio desempeño, arrastrándolas en el orden que corresponda.",
    items: FORTALEZAS,
    bestLabel: "Mejor",
    worstLabel: "Peor",
  },
  {
    id: "fortalezas_autoeval",
    type: "self-rating",
    title: "1.1 Autoevaluación",
    instructions:
      "Ahora autoevalúate en cada una de estas categorías con una nota de 1 a 7, donde 1 es deficiente y 7 es excelente.",
    scaleMin: 1,
    scaleMax: 7,
    items: FORTALEZAS,
  },
  {
    id: "marcas_afinidad",
    type: "ranking",
    title: "2. Afinidad de marcas",
    instructions:
      "Ordena estas marcas según tu afinidad, donde el número 1 es la marca con la que más te identificas y el número 5 la que menos.",
    items: MARCAS,
    bestLabel: "Más afín",
    worstLabel: "Menos afín",
  },
  {
    id: "marcas_afinidad_justificacion",
    type: "open-text",
    title: "2.1 Afinidad de marcas — justificación",
    instructions: "Basándote en el orden que acabas de hacer:",
    prompt:
      "Justifica por qué elegiste tu marca #1 (la más afín) y por qué elegiste tu marca #5 (la menos afín).",
    minLength: 30,
  },
  {
    id: "valores_trabajo",
    type: "ranking",
    title: "3. Lo que buscas en un trabajo de agencia",
    instructions:
      "Ordena de acuerdo a tus preferencias, desde lo que más buscas hasta lo que menos buscas en un trabajo de agencia.",
    items: VALORES_TRABAJO,
    bestLabel: "Más importante",
    worstLabel: "Menos importante",
  },
];

export const SECTION_IDS = SECTIONS.map((s) => s.id);

import { Competencia } from "@/lib/exercises/types";

export type CompetenciaObjetivo = {
  objetivo: number; // 1-7
  importancia: number; // 1-5
  minimoExcluyente: number | null; // 1-7, null = "ninguno"
  penalizarExceso: boolean;
};

export type PesosMatch = {
  competencias: number;
  fortalezas: number;
  marcas: number;
  prioridades: number;
  brecha: number;
};

export type SemaforoUmbrales = { verde: number; amarillo: number };

export type PerfilIdealData = {
  competencias: Record<Competencia, CompetenciaObjetivo>;
  rankingFortalezas: string[];
  rankingMarcas: string[];
  ignorarMarcas: boolean;
  rankingPrioridades: string[];
  brechaAutopercepcionMax: number;
  flagsExcluyentes: string[];
  flagsPenalizantes: { flag: string; puntos: number }[];
  pesos: PesosMatch;
  semaforo: SemaforoUmbrales;
};

export const PESOS_DEFAULT: PesosMatch = {
  competencias: 60,
  fortalezas: 15,
  marcas: 10,
  prioridades: 10,
  brecha: 5,
};

export const SEMAFORO_DEFAULT: SemaforoUmbrales = { verde: 80, amarillo: 65 };

export function perfilIdealVacio(): PerfilIdealData {
  const competencias = {} as Record<Competencia, CompetenciaObjetivo>;
  (["cliente", "resiliencia", "orden", "lenguaje", "actualidad", "criterio", "equipos", "creatividad"] as Competencia[]).forEach((c) => {
    competencias[c] = { objetivo: 5, importancia: 3, minimoExcluyente: null, penalizarExceso: false };
  });
  return {
    competencias,
    rankingFortalezas: ["a", "b", "c", "d", "e", "f"],
    rankingMarcas: ["dior", "savory", "mallplaza", "corona", "santander"],
    ignorarMarcas: false,
    rankingPrioridades: ["a", "b", "c", "d", "e"],
    brechaAutopercepcionMax: 2,
    flagsExcluyentes: [],
    flagsPenalizantes: [],
    pesos: PESOS_DEFAULT,
    semaforo: SEMAFORO_DEFAULT,
  };
}

export type MatchCompetenciaDetalle = {
  competencia: Competencia;
  objetivo: number;
  resultado: number | null;
  delta: number | null;
  cumplimiento: number | null;
  violaMinimo: boolean;
};

export type MatchEstado = {
  descartadoPorFlag: boolean;
  noCumpleMinimo: boolean;
  evaluacionIncompleta: boolean;
};

export type MatchSubpuntajes = {
  competencias: number;
  fortalezas: number;
  marcas: number | null;
  prioridades: number;
  brecha: number;
};

export type MatchResultado = {
  global: number;
  semaforo: "verde" | "amarillo" | "rojo";
  estado: MatchEstado;
  subpuntajes: MatchSubpuntajes;
  detalleCompetencias: MatchCompetenciaDetalle[];
  coincidenciaTop: { fortalezas: boolean; marcas: boolean | null; prioridades: boolean };
  penalizacionFlags: number;
};

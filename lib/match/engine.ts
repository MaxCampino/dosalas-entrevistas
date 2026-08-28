import { Competencia, COMPETENCIAS } from "@/lib/exercises/types";
import { MatchCompetenciaDetalle, MatchEstado, MatchResultado, MatchSubpuntajes, PerfilIdealData } from "./types";

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/** Correlación de Spearman entre dos permutaciones del mismo conjunto de claves. Retorna un valor en [-1, 1]. */
export function spearman(order: string[], ideal: string[]): number {
  const n = ideal.length;
  if (n < 2) return 1;
  const rankOrder = new Map(order.map((k, i) => [k, i]));
  const rankIdeal = new Map(ideal.map((k, i) => [k, i]));

  let sumaDiferenciasCuadrado = 0;
  for (const key of ideal) {
    const a = rankOrder.get(key) ?? 0;
    const b = rankIdeal.get(key) ?? 0;
    sumaDiferenciasCuadrado += (a - b) ** 2;
  }
  return 1 - (6 * sumaDiferenciasCuadrado) / (n * (n * n - 1));
}

export function matchRanking(order: string[], ideal: string[]): { match: number; coincidenciaTop: boolean } {
  const rho = spearman(order, ideal);
  return { match: clamp((100 * (rho + 1)) / 2, 0, 100), coincidenciaTop: order[0] === ideal[0] };
}

export function matchCompetencias(
  resultados: Record<Competencia, number | null>,
  config: PerfilIdealData["competencias"]
): { match: number; detalle: MatchCompetenciaDetalle[] } {
  const detalle: MatchCompetenciaDetalle[] = [];
  let sumaPonderada = 0;
  let sumaPesos = 0;

  for (const competencia of COMPETENCIAS) {
    const { objetivo, importancia, minimoExcluyente, penalizarExceso } = config[competencia];
    const resultado = resultados[competencia];

    if (resultado === null) {
      detalle.push({ competencia, objetivo, resultado: null, delta: null, cumplimiento: null, violaMinimo: false });
      continue;
    }

    const cumplimiento = penalizarExceso
      ? clamp(1 - Math.abs(objetivo - resultado) / 6, 0, 1)
      : clamp(1 - Math.max(0, objetivo - resultado) / 6, 0, 1);

    const violaMinimo = minimoExcluyente !== null && resultado < minimoExcluyente;

    detalle.push({ competencia, objetivo, resultado, delta: Math.round((resultado - objetivo) * 10) / 10, cumplimiento, violaMinimo });
    sumaPonderada += importancia * cumplimiento;
    sumaPesos += importancia;
  }

  const match = sumaPesos > 0 ? clamp((100 * sumaPonderada) / sumaPesos, 0, 100) : 0;
  return { match, detalle };
}

export function matchBrecha(brechaPromedioAbsoluta: number, brechaMax: number): number {
  if (brechaPromedioAbsoluta <= 1) return 100;
  if (brechaMax <= 0) return 0;
  return clamp(100 * Math.max(0, 1 - brechaPromedioAbsoluta / brechaMax), 0, 100);
}

export function calcularMatch(params: {
  perfil: PerfilIdealData;
  competencyScores: Record<Competencia, number | null>;
  rankingFortalezas: string[];
  rankingMarcas: string[];
  rankingPrioridades: string[];
  brechaPromedioAbsoluta: number;
  flagsPostulante: string[];
  evaluacionIncompleta: boolean;
}): MatchResultado {
  const { perfil, competencyScores, rankingFortalezas, rankingMarcas, rankingPrioridades, brechaPromedioAbsoluta, flagsPostulante, evaluacionIncompleta } =
    params;

  const { match: matchComp, detalle: detalleCompetencias } = matchCompetencias(competencyScores, perfil.competencias);
  const { match: matchFort, coincidenciaTop: topFort } = matchRanking(rankingFortalezas, perfil.rankingFortalezas);
  const { match: matchMarcas, coincidenciaTop: topMarcas } = perfil.ignorarMarcas
    ? { match: 0, coincidenciaTop: false }
    : matchRanking(rankingMarcas, perfil.rankingMarcas);
  const { match: matchPrior, coincidenciaTop: topPrior } = matchRanking(rankingPrioridades, perfil.rankingPrioridades);
  const matchBrechaVal = matchBrecha(brechaPromedioAbsoluta, perfil.brechaAutopercepcionMax);

  let pesos = { ...perfil.pesos };
  if (perfil.ignorarMarcas && pesos.marcas > 0) {
    const restantePeso = pesos.competencias + pesos.fortalezas + pesos.prioridades + pesos.brecha;
    const factor = restantePeso > 0 ? (restantePeso + pesos.marcas) / restantePeso : 1;
    pesos = {
      competencias: pesos.competencias * factor,
      fortalezas: pesos.fortalezas * factor,
      prioridades: pesos.prioridades * factor,
      brecha: pesos.brecha * factor,
      marcas: 0,
    };
  }

  const subpuntajes: MatchSubpuntajes = {
    competencias: matchComp,
    fortalezas: matchFort,
    marcas: perfil.ignorarMarcas ? null : matchMarcas,
    prioridades: matchPrior,
    brecha: matchBrechaVal,
  };

  const sumaPonderada =
    (pesos.competencias * matchComp +
      pesos.fortalezas * matchFort +
      (perfil.ignorarMarcas ? 0 : pesos.marcas * matchMarcas) +
      pesos.prioridades * matchPrior +
      pesos.brecha * matchBrechaVal) /
    100;

  const penalizacionFlags = perfil.flagsPenalizantes
    .filter((f) => flagsPostulante.includes(f.flag))
    .reduce((sum, f) => sum + f.puntos, 0);

  const global = clamp(sumaPonderada - penalizacionFlags, 0, 100);

  const descartadoPorFlag = perfil.flagsExcluyentes.some((f) => flagsPostulante.includes(f));
  const noCumpleMinimo = detalleCompetencias.some((d) => d.violaMinimo);

  const estado: MatchEstado = { descartadoPorFlag, noCumpleMinimo, evaluacionIncompleta };

  const semaforo: MatchResultado["semaforo"] =
    global >= perfil.semaforo.verde ? "verde" : global >= perfil.semaforo.amarillo ? "amarillo" : "rojo";

  return {
    global: Math.round(global * 10) / 10,
    semaforo,
    estado,
    subpuntajes,
    detalleCompetencias,
    coincidenciaTop: { fortalezas: topFort, marcas: perfil.ignorarMarcas ? null : topMarcas, prioridades: topPrior },
    penalizacionFlags,
  };
}

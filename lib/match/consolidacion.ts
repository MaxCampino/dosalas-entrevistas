import { COMPETENCIAS } from "@/lib/exercises/types";
import { PerfilIdealData, CompetenciaObjetivo } from "./types";

function promedioOrdenado(a: string[], b: string[]): string[] {
  const posA = new Map(a.map((k, i) => [k, i]));
  const posB = new Map(b.map((k, i) => [k, i]));
  const items = a.map((k) => ({ key: k, promedio: ((posA.get(k) ?? 0) + (posB.get(k) ?? 0)) / 2 }));
  return items.sort((x, y) => x.promedio - y.promedio).map((i) => i.key);
}

function consolidarCompetencia(a: CompetenciaObjetivo, b: CompetenciaObjetivo): CompetenciaObjetivo {
  const minimoExcluyente =
    a.minimoExcluyente === null && b.minimoExcluyente === null
      ? null
      : Math.max(a.minimoExcluyente ?? -Infinity, b.minimoExcluyente ?? -Infinity);
  return {
    objetivo: Math.round(((a.objetivo + b.objetivo) / 2) * 10) / 10,
    importancia: Math.round(((a.importancia + b.importancia) / 2) * 10) / 10,
    minimoExcluyente,
    penalizarExceso: a.penalizarExceso || b.penalizarExceso,
  };
}

export function consolidarPerfiles(a: PerfilIdealData, b: PerfilIdealData): PerfilIdealData {
  const competencias = {} as PerfilIdealData["competencias"];
  for (const c of COMPETENCIAS) {
    competencias[c] = consolidarCompetencia(a.competencias[c], b.competencias[c]);
  }

  const flagsExcluyentes = [...new Set([...a.flagsExcluyentes, ...b.flagsExcluyentes])];
  const flagsPenalizantesMap = new Map<string, number>();
  for (const f of [...a.flagsPenalizantes, ...b.flagsPenalizantes]) {
    flagsPenalizantesMap.set(f.flag, Math.max(flagsPenalizantesMap.get(f.flag) ?? 0, f.puntos));
  }

  const pesosSuma = {
    competencias: (a.pesos.competencias + b.pesos.competencias) / 2,
    fortalezas: (a.pesos.fortalezas + b.pesos.fortalezas) / 2,
    marcas: (a.pesos.marcas + b.pesos.marcas) / 2,
    prioridades: (a.pesos.prioridades + b.pesos.prioridades) / 2,
    brecha: (a.pesos.brecha + b.pesos.brecha) / 2,
  };
  const totalPesos = Object.values(pesosSuma).reduce((s, v) => s + v, 0) || 1;
  const pesos = Object.fromEntries(
    Object.entries(pesosSuma).map(([k, v]) => [k, Math.round((v / totalPesos) * 1000) / 10])
  ) as PerfilIdealData["pesos"];

  return {
    competencias,
    rankingFortalezas: promedioOrdenado(a.rankingFortalezas, b.rankingFortalezas),
    rankingMarcas: promedioOrdenado(a.rankingMarcas, b.rankingMarcas),
    ignorarMarcas: a.ignorarMarcas || b.ignorarMarcas,
    rankingPrioridades: promedioOrdenado(a.rankingPrioridades, b.rankingPrioridades),
    brechaAutopercepcionMax: Math.round(((a.brechaAutopercepcionMax + b.brechaAutopercepcionMax) / 2) * 10) / 10,
    flagsExcluyentes,
    flagsPenalizantes: [...flagsPenalizantesMap.entries()].map(([flag, puntos]) => ({ flag, puntos })),
    pesos,
    semaforo: {
      verde: Math.round((a.semaforo.verde + b.semaforo.verde) / 2),
      amarillo: Math.round((a.semaforo.amarillo + b.semaforo.amarillo) / 2),
    },
  };
}

export type DivergenciaCompetencia = { competencia: string; objetivoA: number; objetivoB: number; diferencia: number };
export type DivergenciaRanking = { key: string; posicionA: number; posicionB: number; diferencia: number };

export function calcularDivergencias(a: PerfilIdealData, b: PerfilIdealData) {
  const competencias: DivergenciaCompetencia[] = COMPETENCIAS.filter(
    (c) => Math.abs(a.competencias[c].objetivo - b.competencias[c].objetivo) >= 2
  ).map((c) => ({
    competencia: c,
    objetivoA: a.competencias[c].objetivo,
    objetivoB: b.competencias[c].objetivo,
    diferencia: Math.round(Math.abs(a.competencias[c].objetivo - b.competencias[c].objetivo) * 10) / 10,
  }));

  function divergenciasRanking(orderA: string[], orderB: string[]): DivergenciaRanking[] {
    const posA = new Map(orderA.map((k, i) => [k, i]));
    const posB = new Map(orderB.map((k, i) => [k, i]));
    return orderA
      .filter((k) => Math.abs((posA.get(k) ?? 0) - (posB.get(k) ?? 0)) >= 2)
      .map((k) => ({ key: k, posicionA: (posA.get(k) ?? 0) + 1, posicionB: (posB.get(k) ?? 0) + 1, diferencia: Math.abs((posA.get(k) ?? 0) - (posB.get(k) ?? 0)) }));
  }

  return {
    competencias,
    rankingFortalezas: divergenciasRanking(a.rankingFortalezas, b.rankingFortalezas),
    rankingMarcas: divergenciasRanking(a.rankingMarcas, b.rankingMarcas),
    rankingPrioridades: divergenciasRanking(a.rankingPrioridades, b.rankingPrioridades),
  };
}

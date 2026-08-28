import { JuicioEscenario, LikertItem, OpcionMultiplePregunta, RankingConfig } from "./types";

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/** Kendall's tau-a between two permutations of the same set of item ids. Returns a value in [-1, 1]. */
export function kendallTau(order: number[], clave: number[]): number {
  const n = clave.length;
  if (n < 2) return 1;
  const rankA = new Map(order.map((id, idx) => [id, idx]));
  const rankB = new Map(clave.map((id, idx) => [id, idx]));

  let concordant = 0;
  let discordant = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = clave[i];
      const b = clave[j];
      const signA = Math.sign((rankA.get(a) ?? 0) - (rankA.get(b) ?? 0));
      const signB = Math.sign((rankB.get(a) ?? 0) - (rankB.get(b) ?? 0));
      if (signA === signB) concordant++;
      else discordant++;
    }
  }
  const totalPairs = (n * (n - 1)) / 2;
  return (concordant - discordant) / totalPairs;
}

/** tau=1 -> 7, tau=-1 -> 1, tau=0 -> 4 */
export function tauToScore(tau: number): number {
  return clamp(((tau + 1) / 2) * 6 + 1, 1, 7);
}

export function scoreRankingConDelegacion(
  config: RankingConfig,
  respuesta: { order: number[]; delegados: number[] }
): { puntaje: number; tau: number; ajusteDelegacion: number } {
  const tau = kendallTau(respuesta.order, config.clave);
  let ajusteDelegacion = 0;

  if (config.delegable && config.delegablesEsperados && config.noDelegablesEsperados) {
    const relevantes = [...config.delegablesEsperados, ...config.noDelegablesEsperados];
    let correctos = 0;
    for (const id of config.delegablesEsperados) {
      if (respuesta.delegados.includes(id)) correctos++;
    }
    for (const id of config.noDelegablesEsperados) {
      if (!respuesta.delegados.includes(id)) correctos++;
    }
    ajusteDelegacion = (correctos / relevantes.length) * 1 - 0.5;
  }

  const puntaje = clamp(tauToScore(tau) + ajusteDelegacion, 1, 7);
  return { puntaje, tau, ajusteDelegacion };
}

export function scoreLikert(items: LikertItem[], scaleMin: number, scaleMax: number, respuestas: Record<string, number>): number {
  const valores = items.map((item) => {
    const raw = respuestas[item.id];
    if (raw === undefined) return null;
    return item.invertido ? scaleMax + scaleMin - raw : raw;
  });
  const validos = valores.filter((v): v is number => v !== null);
  if (validos.length === 0) return 1;
  const promedio = validos.reduce((a, b) => a + b, 0) / validos.length;
  const normalizado = 1 + ((promedio - scaleMin) * 6) / (scaleMax - scaleMin);
  return clamp(normalizado, 1, 7);
}

export function scoreOpcionMultiple(preguntas: OpcionMultiplePregunta[], respuestas: Record<string, number>): number {
  if (preguntas.length === 0) return 1;
  const aciertos = preguntas.filter((p) => respuestas[p.id] === p.correcta).length;
  return clamp(1 + (aciertos / preguntas.length) * 6, 1, 7);
}

export function scoreJuicioSituacional(
  escenarios: JuicioEscenario[],
  respuestas: Record<string, { mejor: number; peor: number }>
): number {
  if (escenarios.length === 0) return 1;
  let total = 0;
  for (const escenario of escenarios) {
    const r = respuestas[escenario.id];
    if (!r) continue;
    if (r.mejor === escenario.mejor) total += 2;
    if (r.peor === escenario.peor) total += 2;
    if (r.mejor === escenario.peor) total -= 1;
    if (r.peor === escenario.mejor) total -= 1;
  }
  const maxTotal = escenarios.length * 4;
  const normalizado = clamp(total, 0, maxTotal);
  return clamp(1 + (normalizado / maxTotal) * 6, 1, 7);
}

/** aciertos/total de errores detectados semánticamente, con penalización por errores inventados. */
export function scoreDeteccion(totalErrores: number, aciertos: number, inventados: number): number {
  if (totalErrores === 0) return 1;
  const base = 1 + (clamp(aciertos, 0, totalErrores) / totalErrores) * 6;
  return clamp(base - inventados * 0.5, 1, 7);
}

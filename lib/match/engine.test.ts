import { test } from "node:test";
import assert from "node:assert/strict";
import { spearman, matchRanking, matchCompetencias, matchBrecha, calcularMatch } from "./engine";
import { consolidarPerfiles, calcularDivergencias } from "./consolidacion";
import { perfilIdealVacio } from "./types";
import { Competencia, COMPETENCIAS } from "@/lib/exercises/types";

test("spearman: orden idéntico da rho=1", () => {
  assert.equal(spearman(["a", "b", "c"], ["a", "b", "c"]), 1);
});

test("spearman: orden invertido da rho=-1", () => {
  assert.equal(spearman(["c", "b", "a"], ["a", "b", "c"]), -1);
});

test("matchRanking: orden idéntico da 100 y coincidencia en el top", () => {
  const { match, coincidenciaTop } = matchRanking(["a", "b", "c"], ["a", "b", "c"]);
  assert.equal(match, 100);
  assert.equal(coincidenciaTop, true);
});

test("matchRanking: orden invertido da 0", () => {
  const { match } = matchRanking(["c", "b", "a"], ["a", "b", "c"]);
  assert.equal(match, 0);
});

function resultadosVacios(valor: number): Record<Competencia, number | null> {
  return Object.fromEntries(COMPETENCIAS.map((c) => [c, valor])) as Record<Competencia, number | null>;
}

test("matchCompetencias: resultado igual al objetivo da cumplimiento 1 (match 100)", () => {
  const perfil = perfilIdealVacio();
  const resultados = resultadosVacios(5); // objetivo default es 5
  const { match, detalle } = matchCompetencias(resultados, perfil.competencias);
  assert.equal(match, 100);
  assert.ok(detalle.every((d) => d.cumplimiento === 1));
});

test("matchCompetencias: sin penalizar exceso, superar el objetivo no penaliza", () => {
  const perfil = perfilIdealVacio();
  const resultados = resultadosVacios(7); // objetivo 5, resultado 7 (excede)
  const { match } = matchCompetencias(resultados, perfil.competencias);
  assert.equal(match, 100);
});

test("matchCompetencias: penalizando exceso, superar el objetivo sí penaliza", () => {
  const perfil = perfilIdealVacio();
  for (const c of COMPETENCIAS) perfil.competencias[c].penalizarExceso = true;
  const resultados = resultadosVacios(7); // objetivo 5, resultado 7 -> |diff|=2
  const { match } = matchCompetencias(resultados, perfil.competencias);
  assert.ok(match < 100);
});

test("matchCompetencias: marca violación de mínimo excluyente", () => {
  const perfil = perfilIdealVacio();
  perfil.competencias.resiliencia.minimoExcluyente = 5;
  const resultados = resultadosVacios(5);
  resultados.resiliencia = 3;
  const { detalle } = matchCompetencias(resultados, perfil.competencias);
  const resiliencia = detalle.find((d) => d.competencia === "resiliencia")!;
  assert.equal(resiliencia.violaMinimo, true);
});

test("matchBrecha: brecha <=1 da 100", () => {
  assert.equal(matchBrecha(0.5, 2), 100);
});

test("matchBrecha: brecha igual al máximo da 0", () => {
  assert.equal(matchBrecha(2, 2), 0);
});

test("calcularMatch: perfil default y postulante que cumple todo da semáforo verde", () => {
  const perfil = perfilIdealVacio();
  const resultado = calcularMatch({
    perfil,
    competencyScores: resultadosVacios(5),
    rankingFortalezas: perfil.rankingFortalezas,
    rankingMarcas: perfil.rankingMarcas,
    rankingPrioridades: perfil.rankingPrioridades,
    brechaPromedioAbsoluta: 0,
    flagsPostulante: [],
    evaluacionIncompleta: false,
  });
  assert.equal(resultado.global, 100);
  assert.equal(resultado.semaforo, "verde");
  assert.equal(resultado.estado.descartadoPorFlag, false);
  assert.equal(resultado.estado.noCumpleMinimo, false);
});

test("calcularMatch: flag excluyente marca descartado_por_flag", () => {
  const perfil = perfilIdealVacio();
  perfil.flagsExcluyentes = ["responsabilidad_evasiva"];
  const resultado = calcularMatch({
    perfil,
    competencyScores: resultadosVacios(5),
    rankingFortalezas: perfil.rankingFortalezas,
    rankingMarcas: perfil.rankingMarcas,
    rankingPrioridades: perfil.rankingPrioridades,
    brechaPromedioAbsoluta: 0,
    flagsPostulante: ["responsabilidad_evasiva"],
    evaluacionIncompleta: false,
  });
  assert.equal(resultado.estado.descartadoPorFlag, true);
});

test("calcularMatch: ignorarMarcas redistribuye el peso y no depende del ranking de marcas", () => {
  const perfil = perfilIdealVacio();
  perfil.ignorarMarcas = true;
  const resultado = calcularMatch({
    perfil,
    competencyScores: resultadosVacios(5),
    rankingFortalezas: perfil.rankingFortalezas,
    rankingMarcas: ["santander", "corona", "mallplaza", "savory", "dior"], // orden invertido, no debería importar
    rankingPrioridades: perfil.rankingPrioridades,
    brechaPromedioAbsoluta: 0,
    flagsPostulante: [],
    evaluacionIncompleta: false,
  });
  assert.equal(resultado.global, 100);
  assert.equal(resultado.subpuntajes.marcas, null);
});

test("consolidarPerfiles: promedia objetivo y toma el mínimo más exigente", () => {
  const a = perfilIdealVacio();
  const b = perfilIdealVacio();
  a.competencias.criterio.objetivo = 4;
  b.competencias.criterio.objetivo = 6;
  a.competencias.criterio.minimoExcluyente = 3;
  b.competencias.criterio.minimoExcluyente = 5;
  const consolidado = consolidarPerfiles(a, b);
  assert.equal(consolidado.competencias.criterio.objetivo, 5);
  assert.equal(consolidado.competencias.criterio.minimoExcluyente, 5);
});

test("calcularDivergencias: detecta diferencia de objetivo >= 2", () => {
  const a = perfilIdealVacio();
  const b = perfilIdealVacio();
  a.competencias.creatividad.objetivo = 3;
  b.competencias.creatividad.objetivo = 6;
  const divergencias = calcularDivergencias(a, b);
  assert.ok(divergencias.competencias.some((d) => d.competencia === "creatividad"));
});

test("calcularDivergencias: detecta diferencia de posición de ranking >= 2", () => {
  const a = perfilIdealVacio();
  const b = perfilIdealVacio();
  b.rankingFortalezas = ["f", "e", "d", "c", "b", "a"]; // invertido completo
  const divergencias = calcularDivergencias(a, b);
  assert.ok(divergencias.rankingFortalezas.length > 0);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  kendallTau,
  tauToScore,
  scoreRankingConDelegacion,
  scoreLikert,
  scoreOpcionMultiple,
  scoreJuicioSituacional,
  scoreDeteccion,
} from "./scoring";
import { EXERCISES } from "./data";
import { JuicioEscenario, LikertItem, OpcionMultiplePregunta } from "./types";

test("kendallTau: orden idéntico da tau=1", () => {
  assert.equal(kendallTau([1, 2, 3, 4], [1, 2, 3, 4]), 1);
});

test("kendallTau: orden invertido da tau=-1", () => {
  assert.equal(kendallTau([4, 3, 2, 1], [1, 2, 3, 4]), -1);
});

test("kendallTau: orden parcialmente correcto da tau entre -1 y 1", () => {
  const tau = kendallTau([2, 1, 3, 4], [1, 2, 3, 4]);
  assert.ok(tau > -1 && tau < 1);
});

test("tauToScore: mapea -1..1 a 1..7", () => {
  assert.equal(tauToScore(1), 7);
  assert.equal(tauToScore(-1), 1);
  assert.equal(tauToScore(0), 4);
});

test("scoreRankingConDelegacion: orden y delegación perfectos dan 7", () => {
  const b1 = EXERCISES.find((e) => e.id === "B1");
  assert.ok(b1 && b1.tipo === "ranking");
  const config = b1.config;
  const { puntaje } = scoreRankingConDelegacion(config, {
    order: config.clave,
    delegados: config.delegablesEsperados!,
  });
  assert.equal(puntaje, 7);
});

test("scoreRankingConDelegacion: orden invertido y delegación opuesta dan 1", () => {
  const b1 = EXERCISES.find((e) => e.id === "B1");
  assert.ok(b1 && b1.tipo === "ranking");
  const config = b1.config;
  const { puntaje } = scoreRankingConDelegacion(config, {
    order: [...config.clave].reverse(),
    delegados: config.noDelegablesEsperados!,
  });
  assert.equal(puntaje, 1);
});

test("scoreLikert: respuestas máximas en directos e invertidos dan 7", () => {
  const items: LikertItem[] = [
    { id: "a", label: "a", invertido: false },
    { id: "b", label: "b", invertido: true },
  ];
  // escala 1-5: máximo acuerdo en directo (5) + máximo desacuerdo en invertido (1) -> ambos favorables
  const score = scoreLikert(items, 1, 5, { a: 5, b: 1 });
  assert.equal(score, 7);
});

test("scoreLikert: peores respuestas dan 1", () => {
  const items: LikertItem[] = [
    { id: "a", label: "a", invertido: false },
    { id: "b", label: "b", invertido: true },
  ];
  const score = scoreLikert(items, 1, 5, { a: 1, b: 5 });
  assert.equal(score, 1);
});

test("scoreOpcionMultiple: todo correcto da 7, todo incorrecto da 1", () => {
  const preguntas: OpcionMultiplePregunta[] = [
    { id: "q1", enunciado: "", opciones: ["a", "b"], correcta: 0 },
    { id: "q2", enunciado: "", opciones: ["a", "b"], correcta: 1 },
  ];
  assert.equal(scoreOpcionMultiple(preguntas, { q1: 0, q2: 1 }), 7);
  assert.equal(scoreOpcionMultiple(preguntas, { q1: 1, q2: 0 }), 1);
});

test("scoreJuicioSituacional: mejor y peor correctos en todos los escenarios da 7", () => {
  const e2 = EXERCISES.find((e) => e.id === "E2");
  assert.ok(e2 && e2.tipo === "juicio_situacional");
  const escenarios = e2.config.escenarios;
  const respuestas = Object.fromEntries(escenarios.map((s) => [s.id, { mejor: s.mejor, peor: s.peor }]));
  assert.equal(scoreJuicioSituacional(escenarios, respuestas), 7);
});

test("scoreJuicioSituacional: invertir mejor y peor en todos los escenarios da 1", () => {
  const escenarios: JuicioEscenario[] = [{ id: "s1", situacion: "", opciones: ["a", "b", "c", "d"], mejor: 1, peor: 3 }];
  const respuestas = { s1: { mejor: 3, peor: 1 } };
  assert.equal(scoreJuicioSituacional(escenarios, respuestas), 1);
});

test("scoreDeteccion: todos los errores detectados sin inventados da 7", () => {
  assert.equal(scoreDeteccion(5, 5, 0), 7);
});

test("scoreDeteccion: penaliza errores inventados", () => {
  assert.equal(scoreDeteccion(5, 5, 2), 6);
});

test("scoreDeteccion: ningún error detectado da 1", () => {
  assert.equal(scoreDeteccion(5, 0, 0), 1);
});

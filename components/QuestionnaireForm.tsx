"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Section, SECTIONS, MARCAS } from "@/lib/questions";
import { EXERCISES } from "@/lib/exercises/data";
import { renderEnunciado } from "@/lib/exercises/template";
import { initialExerciseAnswer, isExerciseComplete } from "@/lib/exercises/form-helpers";
import { ExerciseAnswer, ExerciseAnswers } from "@/lib/exercises/answers";
import { RankingList } from "./RankingList";
import { ScaleInput } from "./ScaleInput";
import { CvUpload, CvValue } from "./CvUpload";
import { ExerciseStep } from "./exercises/ExerciseStep";

type AnswerState =
  | { type: "ranking"; order: string[] }
  | { type: "self-rating"; ratings: Record<string, number> }
  | { type: "likert"; ratings: Record<string, number> }
  | { type: "scenario"; text: string }
  | { type: "open-text"; text: string };

function initialAnswerFor(section: Section): AnswerState {
  switch (section.type) {
    case "ranking":
      return { type: "ranking", order: section.items.map((i) => i.key) };
    case "self-rating":
      return { type: "self-rating", ratings: {} };
    case "likert":
      return { type: "likert", ratings: {} };
    case "scenario":
      return { type: "scenario", text: "" };
    case "open-text":
      return { type: "open-text", text: "" };
  }
}

function isSectionComplete(section: Section, answer: AnswerState): boolean {
  if (section.type === "ranking" && answer.type === "ranking") {
    return answer.order.length === section.items.length;
  }
  if (section.type === "self-rating" && answer.type === "self-rating") {
    return section.items.every((i) => answer.ratings[i.key] !== undefined);
  }
  if (section.type === "likert" && answer.type === "likert") {
    return section.statements.every((s) => answer.ratings[s.key] !== undefined);
  }
  if ((section.type === "scenario" || section.type === "open-text") && (answer.type === "scenario" || answer.type === "open-text")) {
    return answer.text.trim().length >= (section.minLength ?? 1);
  }
  return false;
}

type Step =
  | { kind: "cv" }
  | { kind: "section"; section: Section }
  | { kind: "exercise"; exercise: (typeof EXERCISES)[number] };

const STEPS: Step[] = [
  { kind: "cv" },
  ...SECTIONS.map((section) => ({ kind: "section" as const, section })),
  ...EXERCISES.map((exercise) => ({ kind: "exercise" as const, exercise })),
];

export function QuestionnaireForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [cv, setCv] = useState<CvValue>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>(() =>
    Object.fromEntries(SECTIONS.map((s) => [s.id, initialAnswerFor(s)]))
  );
  const [exerciseAnswers, setExerciseAnswers] = useState<ExerciseAnswers>(() =>
    Object.fromEntries(EXERCISES.map((e) => [e.id, initialExerciseAnswer(e)]))
  );
  const [expired, setExpired] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const marcasOrder = answers["marcas_afinidad"]?.type === "ranking" ? answers["marcas_afinidad"].order : [];
  const contexto = useMemo((): Record<string, string> => {
    if (marcasOrder.length === 0) return {};
    const labelFor = (key: string) => MARCAS.find((m) => m.key === key)?.label ?? key;
    return { marca_1: labelFor(marcasOrder[0]), marca_5: labelFor(marcasOrder[marcasOrder.length - 1]) };
  }, [marcasOrder]);

  const complete = useMemo(() => {
    if (current.kind === "cv") return cv !== null;
    if (current.kind === "section") return isSectionComplete(current.section, answers[current.section.id]);
    if (expired[current.exercise.id]) return true;
    return isExerciseComplete(current.exercise, exerciseAnswers[current.exercise.id]);
  }, [current, cv, answers, exerciseAnswers, expired]);

  const progress = useMemo(() => Math.round(((step + 1) / STEPS.length) * 100), [step]);

  function updateSectionAnswer(sectionId: string, next: AnswerState) {
    setAnswers((prev) => ({ ...prev, [sectionId]: next }));
  }

  function updateExerciseAnswer(exerciseId: string, next: ExerciseAnswer) {
    setExerciseAnswers((prev) => ({ ...prev, [exerciseId]: next }));
  }

  async function handleSubmit() {
    if (!cv) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/questionnaire/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv, answers, exerciseAnswers }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const detail = Array.isArray(data.issues) ? `: ${data.issues.join("; ")}` : "";
        throw new Error((data.error ?? "No se pudo enviar el cuestionario.") + detail);
      }
      router.push("/gracias");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado.");
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="mb-8">
        <div className="h-1.5 w-full rounded-full bg-dosalas-gris-1 overflow-hidden">
          <div className="h-full bg-dosalas-negro transition-all" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-xs text-dosalas-gris-3">
          Paso {step + 1} de {STEPS.length}
        </p>
      </div>

      {current.kind === "cv" && (
        <>
          <h2 className="text-lg font-semibold text-dosalas-negro">Tu CV</h2>
          <p className="mt-1 mb-4 text-sm text-dosalas-gris-3">Antes de comenzar, adjunta tu currículum en PDF.</p>
          <CvUpload value={cv} onChange={setCv} />
        </>
      )}

      {current.kind === "section" && (
        <>
          <h2 className="text-lg font-semibold text-dosalas-negro">{current.section.title}</h2>
          <SectionBody
            section={current.section}
            answer={answers[current.section.id]}
            onChange={(next) => updateSectionAnswer(current.section.id, next)}
          />
        </>
      )}

      {current.kind === "exercise" && (
        <>
          <h2 className="text-lg font-semibold text-dosalas-negro">{current.exercise.titulo}</h2>
          <div className="mt-4">
            <ExerciseStep
              exercise={current.exercise}
              enunciado={renderEnunciado(current.exercise.enunciado, contexto)}
              answer={exerciseAnswers[current.exercise.id]}
              onChange={(next) => updateExerciseAnswer(current.exercise.id, next)}
              onTimeExpire={() => setExpired((prev) => ({ ...prev, [current.exercise.id]: true }))}
            />
          </div>
        </>
      )}

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <div className="mt-8 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="text-sm text-dosalas-gris-3 disabled:opacity-0 hover:underline"
        >
          Atrás
        </button>

        {!isLast ? (
          <button
            type="button"
            disabled={!complete}
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            className="rounded-full bg-dosalas-negro text-white px-6 py-2.5 text-sm font-medium disabled:opacity-30 hover:bg-dosalas-grafito-1"
          >
            Siguiente
          </button>
        ) : (
          <button
            type="button"
            disabled={!complete || submitting}
            onClick={handleSubmit}
            className="rounded-full bg-dosalas-negro text-white px-6 py-2.5 text-sm font-medium disabled:opacity-30 hover:bg-dosalas-grafito-1"
          >
            {submitting ? "Enviando..." : "Enviar cuestionario"}
          </button>
        )}
      </div>
    </div>
  );
}

function SectionBody({
  section,
  answer,
  onChange,
}: {
  section: Section;
  answer: AnswerState;
  onChange: (a: AnswerState) => void;
}) {
  if (section.type === "ranking" && answer.type === "ranking") {
    return (
      <div className="mt-4">
        <p className="text-sm text-dosalas-gris-3 mb-4">{section.instructions}</p>
        <RankingList
          items={section.items}
          order={answer.order}
          onChange={(order) => onChange({ type: "ranking", order })}
          bestLabel={section.bestLabel}
          worstLabel={section.worstLabel}
        />
      </div>
    );
  }

  if (section.type === "self-rating" && answer.type === "self-rating") {
    return (
      <div className="mt-4">
        <p className="text-sm text-dosalas-gris-3 mb-4">{section.instructions}</p>
        <div className="flex flex-col gap-3">
          {section.items.map((item) => (
            <ScaleInput
              key={item.key}
              label={item.label}
              min={section.scaleMin}
              max={section.scaleMax}
              value={answer.ratings[item.key]}
              onChange={(v) =>
                onChange({ type: "self-rating", ratings: { ...answer.ratings, [item.key]: v } })
              }
            />
          ))}
        </div>
      </div>
    );
  }

  if (section.type === "likert" && answer.type === "likert") {
    return (
      <div className="mt-4">
        <p className="text-sm text-dosalas-gris-3 mb-4">{section.instructions}</p>
        <div className="flex flex-col gap-3">
          {section.statements.map((item) => (
            <ScaleInput
              key={item.key}
              label={item.label}
              min={section.scaleMin}
              max={section.scaleMax}
              value={answer.ratings[item.key]}
              onChange={(v) =>
                onChange({ type: "likert", ratings: { ...answer.ratings, [item.key]: v } })
              }
            />
          ))}
        </div>
      </div>
    );
  }

  if (section.type === "scenario" && answer.type === "scenario") {
    return (
      <div className="mt-4">
        <p className="text-sm text-dosalas-gris-3 mb-3 whitespace-pre-wrap">{section.scenario}</p>
        <p className="text-sm font-medium text-dosalas-negro mb-2">{section.prompt}</p>
        <textarea
          value={answer.text}
          onChange={(e) => onChange({ type: "scenario", text: e.target.value })}
          rows={6}
          className="w-full rounded-lg border border-dosalas-gris-1 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-dosalas-negro"
          placeholder="Escribe tu respuesta aquí..."
        />
        <CharCount text={answer.text} min={section.minLength} />
      </div>
    );
  }

  if (section.type === "open-text" && answer.type === "open-text") {
    return (
      <div className="mt-4">
        <p className="text-sm text-dosalas-gris-3 mb-3">{section.instructions}</p>
        <p className="text-sm font-medium text-dosalas-negro mb-2">{section.prompt}</p>
        <textarea
          value={answer.text}
          onChange={(e) => onChange({ type: "open-text", text: e.target.value })}
          rows={6}
          className="w-full rounded-lg border border-dosalas-gris-1 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-dosalas-negro"
          placeholder="Escribe tu respuesta aquí..."
        />
        <CharCount text={answer.text} min={section.minLength} />
      </div>
    );
  }

  return null;
}

function CharCount({ text, min }: { text: string; min?: number }) {
  if (!min) return null;
  const ok = text.trim().length >= min;
  return (
    <p className={`mt-1 text-xs ${ok ? "text-dosalas-gris-2" : "text-amber-600"}`}>
      {text.trim().length} caracteres {ok ? "" : `(mínimo ${min})`}
    </p>
  );
}

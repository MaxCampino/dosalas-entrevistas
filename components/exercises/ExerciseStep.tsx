"use client";

import { Exercise } from "@/lib/exercises/types";
import { ExerciseAnswer, CompuestoParteAnswer } from "@/lib/exercises/answers";
import { RankingDelegable } from "./RankingDelegable";
import { LikertBlock } from "./LikertBlock";
import { OpcionMultipleBlock } from "./OpcionMultipleBlock";
import { JuicioSituacionalBlock } from "./JuicioSituacionalBlock";
import { TextoAbiertoBlock } from "./TextoAbiertoBlock";
import { DeteccionBlock } from "./DeteccionBlock";
import { UploadEnlaceBlock } from "./UploadEnlaceBlock";
import { Timer } from "./Timer";

export function ExerciseStep({
  exercise,
  enunciado,
  answer,
  onChange,
  onTimeExpire,
}: {
  exercise: Exercise;
  enunciado: string;
  answer: ExerciseAnswer;
  onChange: (answer: ExerciseAnswer) => void;
  onTimeExpire: () => void;
}) {
  const timeLimit =
    (exercise.tipo === "ranking" || exercise.tipo === "deteccion" || exercise.tipo === "texto_abierto") &&
    "timeLimitSeconds" in exercise.config
      ? exercise.config.timeLimitSeconds
      : undefined;

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-1">
        <p className="text-sm text-dosalas-gris-3 whitespace-pre-wrap">{enunciado}</p>
        {timeLimit && <Timer limitSeconds={timeLimit} onExpire={onTimeExpire} />}
      </div>

      <div className="mt-4">
        {exercise.tipo === "ranking" && answer.tipo === "ranking" && (
          <RankingDelegable
            items={exercise.config.items}
            order={answer.order}
            delegados={answer.delegados}
            delegable={exercise.config.delegable}
            onChange={(order, delegados) => onChange({ tipo: "ranking", order, delegados })}
          />
        )}

        {exercise.tipo === "likert" && answer.tipo === "likert" && (
          <LikertBlock
            items={exercise.config.items}
            scaleMin={exercise.config.scaleMin}
            scaleMax={exercise.config.scaleMax}
            ratings={answer.ratings}
            onChange={(ratings) => onChange({ tipo: "likert", ratings })}
          />
        )}

        {exercise.tipo === "opcion_multiple" && answer.tipo === "opcion_multiple" && (
          <OpcionMultipleBlock
            preguntas={exercise.config.preguntas}
            respuestas={answer.respuestas}
            onChange={(respuestas) => onChange({ tipo: "opcion_multiple", respuestas })}
          />
        )}

        {exercise.tipo === "juicio_situacional" && answer.tipo === "juicio_situacional" && (
          <JuicioSituacionalBlock
            escenarios={exercise.config.escenarios}
            respuestas={answer.respuestas}
            onChange={(respuestas) => onChange({ tipo: "juicio_situacional", respuestas })}
          />
        )}

        {exercise.tipo === "texto_abierto" && answer.tipo === "texto_abierto" && (
          <TextoAbiertoBlock
            campos={exercise.config.campos}
            contexto={exercise.config.contexto}
            valores={answer.valores}
            onChange={(valores) => onChange({ tipo: "texto_abierto", valores })}
          />
        )}

        {exercise.tipo === "deteccion" && answer.tipo === "deteccion" && (
          <DeteccionBlock
            maxLineas={exercise.config.maxLineas}
            lineas={answer.lineas}
            onChange={(lineas) => onChange({ tipo: "deteccion", lineas })}
          />
        )}

        {exercise.tipo === "upload" && answer.tipo === "upload" && (
          <UploadEnlaceBlock enlace={answer.enlace} opcional={exercise.config.opcional} onChange={(enlace) => onChange({ tipo: "upload", enlace })} />
        )}

        {exercise.tipo === "compuesto" && answer.tipo === "compuesto" && (
          <div className="flex flex-col gap-8">
            {exercise.partes.map(({ id, label, parte }) => {
              const partesActuales = answer.partes;
              const respuestaParte = partesActuales[id];
              const updateParte = (next: CompuestoParteAnswer) => {
                onChange({ tipo: "compuesto", partes: { ...partesActuales, [id]: next } });
              };
              return (
                <div key={id}>
                  <p className="text-sm font-medium text-dosalas-negro mb-3">{label}</p>
                  {parte.tipo === "likert" && respuestaParte?.tipo === "likert" && (
                    <LikertBlock
                      items={parte.config.items}
                      scaleMin={parte.config.scaleMin}
                      scaleMax={parte.config.scaleMax}
                      ratings={respuestaParte.ratings}
                      onChange={(ratings) => updateParte({ tipo: "likert", ratings })}
                    />
                  )}
                  {parte.tipo === "opcion_multiple" && respuestaParte?.tipo === "opcion_multiple" && (
                    <OpcionMultipleBlock
                      preguntas={parte.config.preguntas}
                      respuestas={respuestaParte.respuestas}
                      onChange={(respuestas) => updateParte({ tipo: "opcion_multiple", respuestas })}
                    />
                  )}
                  {parte.tipo === "texto_abierto" && respuestaParte?.tipo === "texto_abierto" && (
                    <TextoAbiertoBlock
                      campos={parte.config.campos}
                      contexto={parte.config.contexto}
                      valores={respuestaParte.valores}
                      onChange={(valores) => updateParte({ tipo: "texto_abierto", valores })}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

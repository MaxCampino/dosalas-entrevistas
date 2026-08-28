"use client";

import { OpcionMultiplePregunta } from "@/lib/exercises/types";

export function OpcionMultipleBlock({
  preguntas,
  respuestas,
  onChange,
}: {
  preguntas: OpcionMultiplePregunta[];
  respuestas: Record<string, number>;
  onChange: (respuestas: Record<string, number>) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      {preguntas.map((pregunta) => (
        <div key={pregunta.id} className="rounded-lg border border-dosalas-gris-1 bg-white px-4 py-3">
          <p className="text-sm text-dosalas-negro mb-3">{pregunta.enunciado}</p>
          <div className="flex flex-col gap-2">
            {pregunta.opciones.map((opcion, idx) => (
              <label key={idx} className="flex items-center gap-2 text-sm text-dosalas-gris-4">
                <input
                  type="radio"
                  name={pregunta.id}
                  checked={respuestas[pregunta.id] === idx}
                  onChange={() => onChange({ ...respuestas, [pregunta.id]: idx })}
                />
                {opcion}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

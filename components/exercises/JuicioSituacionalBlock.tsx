"use client";

import { JuicioEscenario } from "@/lib/exercises/types";

export function JuicioSituacionalBlock({
  escenarios,
  respuestas,
  onChange,
}: {
  escenarios: JuicioEscenario[];
  respuestas: Record<string, { mejor: number; peor: number }>;
  onChange: (respuestas: Record<string, { mejor: number; peor: number }>) => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      {escenarios.map((escenario, i) => {
        const actual = respuestas[escenario.id];
        return (
          <div key={escenario.id} className="rounded-lg border border-dosalas-gris-1 bg-white px-4 py-4">
            <p className="text-xs font-medium text-dosalas-gris-3 mb-1">Escenario {i + 1}</p>
            <p className="text-sm text-dosalas-negro mb-3">{escenario.situacion}</p>
            <div className="flex flex-col gap-2">
              {escenario.opciones.map((opcion, idx) => (
                <div key={idx} className="flex items-center gap-3 text-sm text-dosalas-gris-4">
                  <div className="flex-1">{opcion}</div>
                  <div className="flex-none flex gap-2">
                    <button
                      type="button"
                      onClick={() => onChange({ ...respuestas, [escenario.id]: { mejor: idx, peor: actual?.peor ?? -1 } })}
                      className={`rounded-full px-3 py-1 text-xs font-medium border ${
                        actual?.mejor === idx
                          ? "bg-dosalas-negro text-white border-dosalas-negro"
                          : "bg-white text-dosalas-gris-4 border-dosalas-gris-1"
                      }`}
                    >
                      Mejor
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange({ ...respuestas, [escenario.id]: { mejor: actual?.mejor ?? -1, peor: idx } })}
                      className={`rounded-full px-3 py-1 text-xs font-medium border ${
                        actual?.peor === idx
                          ? "bg-dosalas-negro text-white border-dosalas-negro"
                          : "bg-white text-dosalas-gris-4 border-dosalas-gris-1"
                      }`}
                    >
                      Peor
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

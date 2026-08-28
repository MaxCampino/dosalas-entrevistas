import { Competencia, COMPETENCIA_LABELS, COMPETENCIAS } from "@/lib/exercises/types";
import { EXERCISES } from "@/lib/exercises/data";
import { BrechaCompetencia, ExerciseResult } from "@/lib/exercises/aggregation";

type CompetencyReport = {
  brecha: BrechaCompetencia[];
  coherencia: string | null;
  flags: { exerciseId: string; flag: string }[];
  pendientes: string[];
};

function tituloEjercicio(id: string): string {
  return EXERCISES.find((e) => e.id === id)?.titulo ?? id;
}

export function CompetencyReportView({
  competencyScores,
  competencyReport,
  exerciseResults,
}: {
  competencyScores: Record<Competencia, number | null>;
  competencyReport: CompetencyReport;
  exerciseResults: ExerciseResult[];
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-lg border border-dosalas-gris-1 bg-white p-5">
        <h3 className="text-sm font-semibold text-dosalas-negro mb-3">Competencias (1–7)</h3>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1">
          {COMPETENCIAS.map((c) => (
            <div key={c} className="flex justify-between text-sm text-dosalas-gris-4 max-w-sm">
              <span>{COMPETENCIA_LABELS[c]}</span>
              <span className="font-medium text-dosalas-negro">{competencyScores[c] !== null ? competencyScores[c]!.toFixed(1) : "—"}</span>
            </div>
          ))}
        </div>
        {competencyReport.pendientes.length > 0 && (
          <p className="mt-3 text-xs text-amber-700">
            Pendientes de evaluación manual: {competencyReport.pendientes.map(tituloEjercicio).join(", ")}
          </p>
        )}
      </div>

      {competencyReport.brecha.length > 0 && (
        <div className="rounded-lg border border-dosalas-gris-1 bg-white p-5">
          <h3 className="text-sm font-semibold text-dosalas-negro mb-3">Brecha de autopercepción</h3>
          <div className="flex flex-col gap-1">
            {competencyReport.brecha.map((b) => (
              <div key={b.competencia} className="flex justify-between text-sm text-dosalas-gris-4 max-w-md">
                <span>{COMPETENCIA_LABELS[b.competencia]}</span>
                <span>
                  autopercepción {b.autopercepcion.toFixed(1)} vs. obtenido {b.obtenido.toFixed(1)} —{" "}
                  <span className={b.destacar ? "text-amber-700 font-medium" : "text-dosalas-negro"}>
                    {b.brecha > 0 ? "+" : ""}
                    {b.brecha.toFixed(1)}
                    {b.destacar ? " ⚠ tema para entrevista" : ""}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {competencyReport.coherencia && (
        <div className="rounded-lg border border-dosalas-gris-1 bg-white p-5">
          <h3 className="text-sm font-semibold text-dosalas-negro mb-2">Coherencia motivacional</h3>
          <p className="text-sm text-dosalas-gris-4 whitespace-pre-wrap">{competencyReport.coherencia}</p>
        </div>
      )}

      {competencyReport.flags.length > 0 && (
        <div className="rounded-lg border border-dosalas-gris-1 bg-white p-5">
          <h3 className="text-sm font-semibold text-dosalas-negro mb-2">Flags</h3>
          <ul className="flex flex-col gap-1">
            {competencyReport.flags.map((f, i) => (
              <li key={i} className="text-sm text-dosalas-gris-4">
                {tituloEjercicio(f.exerciseId)}: <span className="font-medium text-dosalas-negro">{f.flag}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-lg border border-dosalas-gris-1 bg-white p-5">
        <h3 className="text-sm font-semibold text-dosalas-negro mb-3">Ejercicios de competencias — detalle</h3>
        <div className="flex flex-col gap-4">
          {EXERCISES.map((exercise) => {
            const resultado = exerciseResults.find((r) => r.exerciseId === exercise.id);
            return (
              <div key={exercise.id} className="border-t border-dosalas-gris-1 pt-3 first:border-t-0 first:pt-0">
                <div className="flex justify-between items-baseline">
                  <p className="text-sm font-medium text-dosalas-negro">
                    {exercise.id} · {exercise.titulo}
                  </p>
                  <span className="text-sm text-dosalas-gris-3">
                    {resultado?.manual
                      ? "Manual"
                      : resultado?.pendiente
                        ? "Pendiente"
                        : resultado?.puntaje !== null && resultado?.puntaje !== undefined
                          ? resultado.puntaje.toFixed(1)
                          : "—"}
                  </span>
                </div>
                {resultado?.detalle !== null && resultado?.detalle !== undefined && (
                  <pre className="mt-1 text-xs text-dosalas-gris-3 whitespace-pre-wrap break-words">
                    {JSON.stringify(resultado.detalle, null, 2)}
                  </pre>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import { COMPETENCIA_LABELS, Competencia } from "@/lib/exercises/types";
import { MatchCompetenciaDetalle, MatchSubpuntajes, MatchEstado } from "@/lib/match/types";
import { LecturaIndividual } from "@/lib/match/ai";

export function MatchReportView({
  matchGlobal,
  semaforo,
  estado,
  subpuntajes,
  perfilVersion,
  lecturaIA,
}: {
  matchGlobal: number;
  semaforo: string;
  estado: MatchEstado;
  subpuntajes: MatchSubpuntajes & { detalleCompetencias?: MatchCompetenciaDetalle[] };
  perfilVersion: number | null;
  lecturaIA: LecturaIndividual | null;
}) {
  const color = semaforo === "verde" ? "text-green-700" : semaforo === "amarillo" ? "text-amber-700" : "text-red-700";
  const detalle = subpuntajes.detalleCompetencias ?? [];

  return (
    <div className="rounded-lg border border-dosalas-gris-1 bg-white p-5 mb-6">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-semibold text-dosalas-negro">Match con el perfil ideal</h3>
        {perfilVersion !== null && <span className="text-xs text-dosalas-gris-3">Perfil v{perfilVersion}</span>}
      </div>
      <p className={`text-3xl font-light mt-2 ${color}`}>{matchGlobal.toFixed(0)}%</p>
      <p className="text-xs text-dosalas-gris-3 mt-1">
        {estado.descartadoPorFlag && "Descartado por flag · "}
        {estado.noCumpleMinimo && "No cumple mínimo · "}
        {estado.evaluacionIncompleta && "Provisional (hay evaluaciones IA pendientes)"}
        {!estado.descartadoPorFlag && !estado.noCumpleMinimo && !estado.evaluacionIncompleta && "Evaluación completa"}
      </p>

      <div className="mt-4 grid grid-cols-5 gap-2 text-xs">
        <div>
          <p className="text-dosalas-gris-3">Competencias</p>
          <p className="font-medium text-dosalas-negro">{subpuntajes.competencias.toFixed(0)}</p>
        </div>
        <div>
          <p className="text-dosalas-gris-3">Fortalezas</p>
          <p className="font-medium text-dosalas-negro">{subpuntajes.fortalezas.toFixed(0)}</p>
        </div>
        <div>
          <p className="text-dosalas-gris-3">Marcas</p>
          <p className="font-medium text-dosalas-negro">{subpuntajes.marcas !== null ? subpuntajes.marcas.toFixed(0) : "—"}</p>
        </div>
        <div>
          <p className="text-dosalas-gris-3">Prioridades</p>
          <p className="font-medium text-dosalas-negro">{subpuntajes.prioridades.toFixed(0)}</p>
        </div>
        <div>
          <p className="text-dosalas-gris-3">Brecha</p>
          <p className="font-medium text-dosalas-negro">{subpuntajes.brecha.toFixed(0)}</p>
        </div>
      </div>

      {detalle.length > 0 && (
        <table className="w-full text-xs mt-4">
          <thead className="text-left text-dosalas-gris-3">
            <tr>
              <th className="py-1 font-medium">Competencia</th>
              <th className="py-1 font-medium">Objetivo</th>
              <th className="py-1 font-medium">Resultado</th>
              <th className="py-1 font-medium">Delta</th>
              <th className="py-1 font-medium">Mínimo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dosalas-gris-1">
            {detalle.map((d) => (
              <tr key={d.competencia}>
                <td className="py-1 text-dosalas-negro">{COMPETENCIA_LABELS[d.competencia as Competencia]}</td>
                <td className="py-1 text-dosalas-gris-4">{d.objetivo}</td>
                <td className="py-1 text-dosalas-gris-4">{d.resultado ?? "—"}</td>
                <td className={`py-1 ${d.delta !== null && d.delta < 0 ? "text-red-600" : "text-dosalas-gris-4"}`}>{d.delta ?? "—"}</td>
                <td className="py-1">{d.violaMinimo ? <span className="text-red-600 font-medium">no cumple</span> : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {lecturaIA && (
        <div className="mt-5 flex flex-col gap-3 text-xs">
          <p className="text-dosalas-gris-4">{lecturaIA.resumen}</p>
          <div>
            <p className="font-medium text-dosalas-negro mb-1">Fortalezas vs. perfil</p>
            <ul className="list-disc pl-4 text-dosalas-gris-4">
              {lecturaIA.fortalezas_vs_perfil.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-medium text-dosalas-negro mb-1">Brechas vs. perfil</p>
            <ul className="list-disc pl-4 text-dosalas-gris-4">
              {lecturaIA.brechas_vs_perfil.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-medium text-dosalas-negro mb-1">Preguntas sugeridas para la entrevista</p>
            <ul className="list-disc pl-4 text-dosalas-gris-4">
              {lecturaIA.preguntas_para_entrevista.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

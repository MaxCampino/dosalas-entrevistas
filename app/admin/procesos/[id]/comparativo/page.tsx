import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { procesos, applicants, responses, matchResults, perfilesIdealesConsolidados, decisionNotes } from "@/lib/db/schema";
import { SiteHeader } from "@/components/SiteHeader";
import { COMPETENCIA_LABELS, COMPETENCIAS, Competencia } from "@/lib/exercises/types";
import { PerfilIdealData } from "@/lib/match/types";
import { actualizarEstadoManual, agregarNota, recalcularMatchesDelProceso } from "../../actions";

export const dynamic = "force-dynamic";

const ESTADOS = ["pendiente", "entrevistar", "descartado", "finalista", "contratado"] as const;

export default async function ComparativoPage(props: PageProps<"/admin/procesos/[id]/comparativo">) {
  const { id } = await props.params;
  const proceso = await db.query.procesos.findFirst({ where: eq(procesos.id, id) });
  if (!proceso) notFound();

  const consolidado = await db.query.perfilesIdealesConsolidados.findFirst({ where: eq(perfilesIdealesConsolidados.procesoId, id) });
  const perfil = consolidado?.data as PerfilIdealData | undefined;

  const filas = await db
    .select()
    .from(applicants)
    .innerJoin(responses, eq(responses.applicantId, applicants.id))
    .leftJoin(matchResults, eq(matchResults.applicantId, applicants.id))
    .where(eq(applicants.procesoId, id))
    .orderBy(desc(matchResults.matchGlobal));

  const notas = await db.select().from(decisionNotes).orderBy(desc(decisionNotes.createdAt));
  const notasPorApplicant = new Map<string, typeof notas>();
  for (const nota of notas) {
    if (!notasPorApplicant.has(nota.applicantId)) notasPorApplicant.set(nota.applicantId, []);
    notasPorApplicant.get(nota.applicantId)!.push(nota);
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-10">
        <Link href={`/admin/procesos/${id}`} className="text-sm text-dosalas-gris-3 hover:underline">
          ← {proceso.nombre}
        </Link>

        <div className="mt-4 mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-dosalas-negro">Comparativo</h1>
          <div className="flex gap-2">
            <form action={recalcularMatchesDelProceso.bind(null, id)}>
              <button type="submit" className="text-xs font-medium px-3 py-1.5 rounded-full border border-dosalas-gris-1 text-dosalas-gris-4 hover:bg-dosalas-perla">
                Recalcular matches
              </button>
            </form>
            <a
              href={`/api/admin/procesos/${id}/comparativo.csv`}
              className="text-xs font-medium px-3 py-1.5 rounded-full border border-dosalas-gris-1 text-dosalas-gris-4 hover:bg-dosalas-perla"
            >
              Exportar CSV
            </a>
          </div>
        </div>

        {!perfil && (
          <p className="mb-6 text-sm text-amber-700 bg-amber-50 border border-amber-300 rounded-lg px-4 py-3">
            Todavía no hay perfil ideal consolidado para este proceso, así que no se puede calcular el match numérico (la columna Brief sigue funcionando si el proceso tiene un brief cualitativo).
          </p>
        )}

        <div className="overflow-x-auto rounded-lg border border-dosalas-gris-1 bg-white mb-10">
          <table className="w-full text-sm">
            <thead className="bg-dosalas-perla text-left text-dosalas-gris-3">
              <tr>
                <th className="px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Nombre</th>
                <th className="px-3 py-2 font-medium">Match</th>
                <th className="px-3 py-2 font-medium">Brief</th>
                <th className="px-3 py-2 font-medium">Estado</th>
                <th className="px-3 py-2 font-medium">Comp.</th>
                <th className="px-3 py-2 font-medium">Fort.</th>
                <th className="px-3 py-2 font-medium">Marcas</th>
                <th className="px-3 py-2 font-medium">Priorid.</th>
                <th className="px-3 py-2 font-medium">Brecha</th>
                <th className="px-3 py-2 font-medium">Enviado</th>
                <th className="px-3 py-2 font-medium">Decisión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dosalas-gris-1">
              {filas.map((fila, idx) => {
                const applicant = fila.applicants;
                const response = fila.responses;
                const match = fila.match_results;
                const sub = match?.subpuntajes as { competencias: number; fortalezas: number; marcas: number | null; prioridades: number; brecha: number } | undefined;
                const estado = match?.estado as { descartadoPorFlag: boolean; noCumpleMinimo: boolean; evaluacionIncompleta: boolean } | undefined;
                const briefMatch = match?.briefMatch as { match: "alto" | "medio" | "bajo" } | null | undefined;
                return (
                  <tr key={applicant.id} className={estado?.descartadoPorFlag || estado?.noCumpleMinimo ? "bg-red-50" : ""}>
                    <td className="px-3 py-2 text-dosalas-gris-3">{idx + 1}</td>
                    <td className="px-3 py-2">
                      <Link href={`/admin/${applicant.id}`} className="font-medium text-dosalas-negro hover:underline">
                        {applicant.name ?? applicant.email}
                      </Link>
                    </td>
                    <td className="px-3 py-2">
                      {match ? (
                        <span
                          className={`font-medium ${
                            match.semaforo === "verde" ? "text-green-700" : match.semaforo === "amarillo" ? "text-amber-700" : "text-red-700"
                          }`}
                        >
                          {Number(match.matchGlobal).toFixed(0)}%{estado?.evaluacionIncompleta ? " ⏳" : ""}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {briefMatch ? (
                        <span
                          className={`text-xs font-medium ${
                            briefMatch.match === "alto" ? "text-green-700" : briefMatch.match === "medio" ? "text-amber-700" : "text-red-700"
                          }`}
                        >
                          {briefMatch.match}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs text-dosalas-gris-3">
                      {estado?.descartadoPorFlag ? "Descartado por flag" : estado?.noCumpleMinimo ? "No cumple mínimo" : estado?.evaluacionIncompleta ? "Provisional" : estado ? "Completo" : "—"}
                    </td>
                    <td className="px-3 py-2 text-dosalas-gris-4">{sub?.competencias?.toFixed(0) ?? "—"}</td>
                    <td className="px-3 py-2 text-dosalas-gris-4">{sub?.fortalezas?.toFixed(0) ?? "—"}</td>
                    <td className="px-3 py-2 text-dosalas-gris-4">{sub?.marcas !== null && sub?.marcas !== undefined ? sub.marcas.toFixed(0) : "—"}</td>
                    <td className="px-3 py-2 text-dosalas-gris-4">{sub?.prioridades?.toFixed(0) ?? "—"}</td>
                    <td className="px-3 py-2 text-dosalas-gris-4">{sub?.brecha?.toFixed(0) ?? "—"}</td>
                    <td className="px-3 py-2 text-dosalas-gris-3">{response.submittedAt.toLocaleDateString("es-CL")}</td>
                    <td className="px-3 py-2">
                      <form action={async (formData: FormData) => {
                        "use server";
                        await actualizarEstadoManual(applicant.id, String(formData.get("estado")));
                      }}>
                        <select
                          name="estado"
                          defaultValue={applicant.estadoManual}
                          onChange={(e) => e.target.form?.requestSubmit()}
                          className="text-xs rounded border border-dosalas-gris-1 px-1.5 py-1"
                        >
                          {ESTADOS.map((e) => (
                            <option key={e} value={e}>
                              {e}
                            </option>
                          ))}
                        </select>
                      </form>
                    </td>
                  </tr>
                );
              })}
              {filas.length === 0 && (
                <tr>
                  <td colSpan={12} className="px-3 py-6 text-center text-dosalas-gris-3">
                    Todavía no hay postulantes en este proceso.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {perfil && (
          <div className="overflow-x-auto rounded-lg border border-dosalas-gris-1 bg-white mb-10">
            <table className="w-full text-sm">
              <thead className="bg-dosalas-perla text-left text-dosalas-gris-3">
                <tr>
                  <th className="px-3 py-2 font-medium">Competencia</th>
                  <th className="px-3 py-2 font-medium">Objetivo</th>
                  {filas.map((f) => (
                    <th key={f.applicants.id} className="px-3 py-2 font-medium">
                      {f.applicants.name?.split(" ")[0] ?? f.applicants.email.split("@")[0]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dosalas-gris-1">
                {COMPETENCIAS.map((c) => {
                  const valores = filas.map((f) => (f.responses.competencyScores as Record<Competencia, number | null>)[c]);
                  const mejor = Math.max(...valores.filter((v): v is number => v !== null), -Infinity);
                  return (
                    <tr key={c}>
                      <td className="px-3 py-2 text-dosalas-negro">{COMPETENCIA_LABELS[c]}</td>
                      <td className="px-3 py-2 text-dosalas-gris-3">{perfil.competencias[c].objetivo}</td>
                      {valores.map((v, i) => (
                        <td
                          key={i}
                          className={`px-3 py-2 ${
                            v === null
                              ? "text-dosalas-gris-2"
                              : v === mejor
                                ? "font-semibold text-green-700"
                                : v < perfil.competencias[c].objetivo
                                  ? "text-red-600"
                                  : "text-dosalas-gris-4"
                          }`}
                        >
                          {v !== null ? v.toFixed(1) : "—"}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-4">
          <h2 className="text-sm font-semibold text-dosalas-negro">Notas de decisión</h2>
          {filas.map((f) => (
            <div key={f.applicants.id} className="rounded-lg border border-dosalas-gris-1 bg-white p-4">
              <p className="text-sm font-medium text-dosalas-negro mb-2">{f.applicants.name ?? f.applicants.email}</p>
              <div className="flex flex-col gap-1 mb-2">
                {(notasPorApplicant.get(f.applicants.id) ?? []).map((n) => (
                  <p key={n.id} className="text-xs text-dosalas-gris-4">
                    <span className="font-medium">{n.autorEmail}</span> ({new Date(n.createdAt).toLocaleDateString("es-CL")}): {n.texto}
                  </p>
                ))}
              </div>
              <form
                action={async (formData: FormData) => {
                  "use server";
                  await agregarNota(f.applicants.id, id, String(formData.get("texto")));
                }}
                className="flex gap-2"
              >
                <input
                  name="texto"
                  placeholder="Agregar nota..."
                  className="flex-1 rounded border border-dosalas-gris-1 px-3 py-1.5 text-xs"
                />
                <button type="submit" className="text-xs font-medium px-3 py-1.5 rounded-full bg-dosalas-negro text-white">
                  Agregar
                </button>
              </form>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { procesos, perfilesIdealesIndividuales, perfilesIdealesConsolidados, applicants } from "@/lib/db/schema";
import { SiteHeader } from "@/components/SiteHeader";
import { PerfilIdealForm } from "@/components/admin/PerfilIdealForm";
import { BriefEditor } from "@/components/admin/BriefEditor";
import { PerfilIdealData, perfilIdealVacio } from "@/lib/match/types";
import { COMPETENCIA_LABELS } from "@/lib/exercises/types";
import { calcularDivergencias } from "@/lib/match/consolidacion";
import { guardarPerfilIndividual, consolidarPerfilAction, cambiarEstadoProceso, actualizarBrief } from "../actions";

export const dynamic = "force-dynamic";

export default async function ProcesoDetallePage(props: PageProps<"/admin/procesos/[id]">) {
  const { id } = await props.params;
  const session = await auth();
  const adminEmail = session!.user!.email!.toLowerCase();

  const proceso = await db.query.procesos.findFirst({ where: eq(procesos.id, id) });
  if (!proceso) notFound();

  const [miPerfil, otroPerfil, consolidado, postulantesCount] = await Promise.all([
    db.query.perfilesIdealesIndividuales.findFirst({ where: and(eq(perfilesIdealesIndividuales.procesoId, id), eq(perfilesIdealesIndividuales.adminEmail, adminEmail)) }),
    db.query.perfilesIdealesIndividuales.findFirst({ where: and(eq(perfilesIdealesIndividuales.procesoId, id), ne(perfilesIdealesIndividuales.adminEmail, adminEmail)) }),
    db.query.perfilesIdealesConsolidados.findFirst({ where: eq(perfilesIdealesConsolidados.procesoId, id) }),
    db.select().from(applicants).where(eq(applicants.procesoId, id)),
  ]);

  const inviteUrl = `https://postulaciones.dosalas.cl/postular/${proceso.token}`;
  const divergencias = otroPerfil && miPerfil ? calcularDivergencias(miPerfil.data as PerfilIdealData, otroPerfil.data as PerfilIdealData) : null;

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-10">
        <Link href="/admin/procesos" className="text-sm text-dosalas-gris-3 hover:underline">
          ← Procesos
        </Link>

        <div className="mt-4 mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-dosalas-negro">{proceso.nombre}</h1>
            <p className="text-sm text-dosalas-gris-3">{proceso.cargo}</p>
          </div>
          <div className="flex gap-2">
            {(["borrador", "abierto", "cerrado"] as const).map((estado) => (
              <form key={estado} action={cambiarEstadoProceso.bind(null, proceso.id, estado)}>
                <button
                  type="submit"
                  disabled={proceso.estado === estado}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
                    proceso.estado === estado ? "bg-dosalas-negro text-white border-dosalas-negro" : "border-dosalas-gris-1 text-dosalas-gris-4"
                  }`}
                >
                  {estado}
                </button>
              </form>
            ))}
          </div>
        </div>

        <div className="rounded-lg bg-dosalas-perla border border-dosalas-gris-1 px-4 py-3 mb-8 text-sm">
          <p className="text-dosalas-gris-4">
            Link de postulación: <span className="font-mono text-dosalas-negro">{inviteUrl}</span>
          </p>
          <p className="text-dosalas-gris-3 mt-1">{postulantesCount.length} postulante(s) en este proceso.</p>
          <Link href={`/admin/procesos/${proceso.id}/comparativo`} className="text-dosalas-negro font-medium hover:underline">
            Ver comparativo →
          </Link>
        </div>

        <BriefEditor procesoId={proceso.id} initialBrief={proceso.briefTalento ?? ""} onSave={actualizarBrief} />

        {divergencias && (divergencias.competencias.length > 0 || divergencias.rankingFortalezas.length > 0 || divergencias.rankingMarcas.length > 0 || divergencias.rankingPrioridades.length > 0) && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 mb-8 text-sm">
            <p className="font-medium text-amber-800 mb-2">Divergencias con el otro perfil ideal — conversarlas antes de consolidar</p>
            {divergencias.competencias.map((d) => (
              <p key={d.competencia} className="text-amber-800">
                {COMPETENCIA_LABELS[d.competencia as keyof typeof COMPETENCIA_LABELS]}: {d.objetivoA} vs {d.objetivoB}
              </p>
            ))}
            {divergencias.rankingFortalezas.length > 0 && <p className="text-amber-800">Ranking de fortalezas difiere en {divergencias.rankingFortalezas.length} ítem(s)</p>}
            {divergencias.rankingMarcas.length > 0 && <p className="text-amber-800">Ranking de marcas difiere en {divergencias.rankingMarcas.length} ítem(s)</p>}
            {divergencias.rankingPrioridades.length > 0 && <p className="text-amber-800">Ranking de prioridades difiere en {divergencias.rankingPrioridades.length} ítem(s)</p>}
          </div>
        )}

        <div className="mb-8 flex items-center justify-between rounded-lg border border-dosalas-gris-1 bg-white px-4 py-3 text-sm">
          <div>
            <p className="text-dosalas-negro font-medium">Perfil consolidado</p>
            <p className="text-dosalas-gris-3">
              {consolidado
                ? consolidado.consolidadoAt
                  ? `Congelado (v${consolidado.version}) por ${consolidado.consolidadoPorEmail} el ${new Date(consolidado.consolidadoAt).toLocaleDateString("es-CL")}`
                  : `Automático a partir de ${otroPerfil && miPerfil ? "ambos perfiles" : "un perfil"} (sin congelar)`
                : "Todavía no hay suficientes perfiles individuales guardados"}
            </p>
          </div>
          {consolidado && !consolidado.consolidadoAt && otroPerfil && miPerfil && (
            <form action={consolidarPerfilAction.bind(null, proceso.id)}>
              <button type="submit" className="rounded-full bg-dosalas-negro text-white px-4 py-1.5 text-xs font-medium hover:bg-dosalas-grafito-1">
                Consolidar y congelar
              </button>
            </form>
          )}
        </div>

        <h2 className="text-sm font-semibold text-dosalas-negro mb-3">Mi perfil ideal ({adminEmail})</h2>
        <PerfilIdealForm procesoId={proceso.id} initialData={(miPerfil?.data as PerfilIdealData) ?? perfilIdealVacio()} onSave={guardarPerfilIndividual} />

        {otroPerfil ? (
          <p className="mt-6 text-xs text-dosalas-gris-3">El otro administrador ({otroPerfil.adminEmail}) ya guardó su perfil ideal.</p>
        ) : (
          <p className="mt-6 text-xs text-dosalas-gris-3">El otro administrador todavía no ha guardado su perfil ideal.</p>
        )}
      </main>
    </>
  );
}

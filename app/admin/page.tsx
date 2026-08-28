import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { signOut } from "@/auth";
import { db } from "@/lib/db";
import { applicants, responses } from "@/lib/db/schema";
import { SiteHeader } from "@/components/SiteHeader";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const rows = await db
    .select({
      applicantId: applicants.id,
      name: applicants.name,
      email: applicants.email,
      submittedAt: responses.submittedAt,
      reportSentAt: responses.reportSentAt,
      responseId: responses.id,
    })
    .from(applicants)
    .innerJoin(responses, eq(responses.applicantId, applicants.id))
    .orderBy(desc(responses.submittedAt));

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-xl font-semibold text-dosalas-negro">
          Todos los postulantes
        </h1>
        <div className="flex items-center gap-4">
          <Link href="/admin/procesos" className="text-sm text-dosalas-negro font-medium hover:underline">
            Procesos →
          </Link>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button type="submit" className="text-sm text-dosalas-gris-3 hover:underline">
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-dosalas-gris-3 text-sm">Todavía no hay respuestas.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-dosalas-gris-1 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-dosalas-perla text-left text-dosalas-gris-3">
              <tr>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Correo</th>
                <th className="px-4 py-3 font-medium">Enviado</th>
                <th className="px-4 py-3 font-medium">Informe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dosalas-perla">
              {rows.map((row) => (
                <tr key={row.responseId} className="hover:bg-dosalas-perla">
                  <td className="px-4 py-3">
                    <Link href={`/admin/${row.applicantId}`} className="font-medium text-dosalas-negro hover:underline">
                      {row.name ?? "Sin nombre"}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-dosalas-gris-3">{row.email}</td>
                  <td className="px-4 py-3 text-dosalas-gris-3">
                    {row.submittedAt.toLocaleDateString("es-CL", { timeZone: "America/Santiago" })}
                  </td>
                  <td className="px-4 py-3 text-dosalas-gris-3">
                    {row.reportSentAt ? "Enviado" : "No enviado"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </main>
    </>
  );
}

import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { procesos } from "@/lib/db/schema";
import { SiteHeader } from "@/components/SiteHeader";
import { RolePickerDialog } from "@/components/admin/RolePickerDialog";

export const dynamic = "force-dynamic";

export default async function ProcesosPage() {
  const rows = await db.select().from(procesos).orderBy(desc(procesos.createdAt));

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-10">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-xl font-semibold text-dosalas-negro">Procesos de selección</h1>
          <Link href="/admin" className="text-sm text-dosalas-gris-3 hover:underline">
            Ver todos los postulantes →
          </Link>
        </div>
        <p className="text-sm text-dosalas-gris-3 mb-6">Elige el cargo para abrir un nuevo proceso.</p>

        <RolePickerDialog />

        <div className="flex flex-col gap-2">
          {rows.map((p) => (
            <Link
              key={p.id}
              href={`/admin/procesos/${p.id}`}
              className="flex items-center justify-between rounded-lg border border-dosalas-gris-1 bg-white px-4 py-3 hover:bg-dosalas-perla"
            >
              <div>
                <p className="text-sm font-medium text-dosalas-negro">{p.nombre}</p>
                <p className="text-xs text-dosalas-gris-3">{p.cargo}</p>
              </div>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                  p.estado === "abierto"
                    ? "bg-green-100 text-green-700"
                    : p.estado === "cerrado"
                      ? "bg-dosalas-gris-1 text-dosalas-gris-4"
                      : "bg-amber-100 text-amber-700"
                }`}
              >
                {p.estado}
              </span>
            </Link>
          ))}
          {rows.length === 0 && <p className="text-sm text-dosalas-gris-3">Todavía no hay procesos.</p>}
        </div>
      </main>
    </>
  );
}

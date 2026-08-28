import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function AccesoDenegado() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full text-center">
          <h1 className="text-xl font-semibold text-dosalas-negro">Acceso restringido</h1>
          <p className="mt-4 text-dosalas-gris-3">
            Esta sección es solo para el equipo de Dos Alas. Si crees que esto es un
            error, escribe a max@dosalas.cl.
          </p>
          <Link href="/" className="mt-6 inline-block text-sm underline text-dosalas-gris-3">
            Volver al inicio
          </Link>
        </div>
      </main>
    </>
  );
}

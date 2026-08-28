import Link from "next/link";
import { auth } from "@/auth";
import { getApplicantStatus } from "@/lib/db/applicant-helpers";
import { SiteHeader } from "@/components/SiteHeader";

export default async function CuestionarioIntroPage() {
  const session = await auth();
  const email = session!.user!.email!.toLowerCase();
  const { proceso, existing } = await getApplicantStatus(email);

  if (existing) {
    return (
      <>
        <SiteHeader />
        <main className="flex-1 flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full text-center">
            <h1 className="text-xl font-semibold text-dosalas-negro">Ya respondiste este cuestionario</h1>
            <p className="mt-4 text-dosalas-gris-3">
              Recibimos tus respuestas el{" "}
              {existing.submittedAt.toLocaleString("es-CL", { timeZone: "America/Santiago" })}.
              Si necesitas modificar algo, escribe directamente a max@dosalas.cl.
            </p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-lg w-full">
          <p className="text-xs font-medium tracking-wide text-dosalas-gris-3 uppercase mb-2">{proceso.cargo}</p>
          <h1 className="text-2xl font-light text-dosalas-negro leading-snug">
            Bienvenido al proceso de selección de Dos Alas.
          </h1>
          <p className="mt-4 text-dosalas-gris-4">
            Para nosotros el equipo es lo más importante, por eso hemos diseñado una manera de
            seleccionar talento que nos permita conocerte mejor.
          </p>

          <div className="mt-8 rounded-lg border border-dosalas-gris-1 bg-white p-5">
            <h2 className="text-sm font-semibold text-dosalas-negro mb-2">¿En qué consiste?</h2>
            <p className="text-sm text-dosalas-gris-4">
              Vas a adjuntar tu CV y responder una serie de ejercicios: algunos de priorización y
              autoevaluación, y otros con casos y preguntas abiertas que buscan conocer cómo piensas
              y cómo actúas frente a situaciones reales de agencia. Toma entre 30 y 45 minutos.
            </p>
            <p className="mt-3 text-sm text-dosalas-gris-4">
              Una vez que termines, te enviaremos un correo comunicándote el resultado y, si
              corresponde, coordinaremos una entrevista.
            </p>
          </div>

          <Link
            href="/cuestionario/responder"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-dosalas-negro text-white px-6 py-3 text-sm font-medium hover:bg-dosalas-grafito-1 transition-colors"
          >
            Comenzar
          </Link>
        </div>
      </main>
    </>
  );
}

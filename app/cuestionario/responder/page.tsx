import { auth } from "@/auth";
import { getApplicantStatus } from "@/lib/db/applicant-helpers";
import { QuestionnaireForm } from "@/components/QuestionnaireForm";
import { SiteHeader } from "@/components/SiteHeader";

export default async function ResponderPage() {
  const session = await auth();
  const email = session!.user!.email!.toLowerCase();
  const { existing } = await getApplicantStatus(email);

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
      <main className="flex-1">
        <QuestionnaireForm />
      </main>
    </>
  );
}

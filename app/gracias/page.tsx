import { SiteHeader } from "@/components/SiteHeader";

export default function Gracias() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full text-center">
          <h1 className="text-xl font-semibold text-dosalas-negro">¡Listo, gracias!</h1>
          <p className="mt-4 text-dosalas-gris-3">
            Recibimos tus respuestas correctamente. El equipo de Dos Alas las revisará
            antes de tu entrevista. Nos pondremos en contacto contigo pronto.
          </p>
        </div>
      </main>
    </>
  );
}

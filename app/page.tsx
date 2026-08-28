import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { GoogleIcon } from "@/components/GoogleIcon";

export default async function Home() {
  const session = await auth();

  if (session?.user) {
    redirect(session.user.isAdmin ? "/admin" : "/cuestionario");
  }

  return (
    <main className="flex-1 flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full text-center">
        <Image
          src="/dosalas-logo.png"
          alt="Dos Alas"
          width={160}
          height={34}
          className="mx-auto h-7 w-auto"
          priority
        />
        <h1 className="mt-6 text-3xl font-light text-dosalas-negro">
          Postulaciones Dos Alas
        </h1>
        <p className="mt-4 text-dosalas-gris-3">
          Antes de tu entrevista, queremos conocerte mejor. Inicia sesión con tu
          cuenta de Google para comenzar tu proceso de postulación.
        </p>

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/cuestionario" });
          }}
          className="mt-8"
        >
          <button
            type="submit"
            className="inline-flex items-center gap-3 rounded-full bg-dosalas-negro text-white px-6 py-3 text-sm font-medium hover:bg-dosalas-grafito-1 transition-colors"
          >
            <GoogleIcon />
            Continuar con Google
          </button>
        </form>

        <p className="mt-6 text-xs text-dosalas-gris-2">
          Tus respuestas son confidenciales y solo serán vistas por el equipo de
          Dos Alas a cargo del proceso de selección.
        </p>

        <Link href="/equipo" className="mt-10 inline-block text-xs text-dosalas-gris-2 hover:underline">
          ¿Eres parte del equipo Dos Alas? Ingresa aquí →
        </Link>
      </div>
    </main>
  );
}

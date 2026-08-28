import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "./index";
import { procesos, GENERAL_PROCESO_TOKEN, Proceso } from "./schema";
import { PROCESO_TOKEN_COOKIE } from "@/lib/proceso-cookie";

export async function getOrCreateGeneralProceso(): Promise<Proceso> {
  const existing = await db.query.procesos.findFirst({ where: eq(procesos.token, GENERAL_PROCESO_TOKEN) });
  if (existing) return existing;

  const [created] = await db
    .insert(procesos)
    .values({
      nombre: "General",
      cargo: "Gerente de Proyecto",
      token: GENERAL_PROCESO_TOKEN,
      estado: "abierto",
    })
    .onConflictDoNothing()
    .returning();

  if (created) return created;

  // Otra request lo creó en paralelo justo ahora.
  const retried = await db.query.procesos.findFirst({ where: eq(procesos.token, GENERAL_PROCESO_TOKEN) });
  if (!retried) throw new Error("No se pudo resolver el proceso general");
  return retried;
}

export async function getProcesoByToken(token: string): Promise<Proceso | undefined> {
  return db.query.procesos.findFirst({ where: eq(procesos.token, token) });
}

/** Resuelve el proceso actual a partir de la cookie seteada por /postular/[token]; si no hay una válida, usa el proceso general. */
export async function resolveCurrentProceso(): Promise<Proceso> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PROCESO_TOKEN_COOKIE)?.value;
  if (token) {
    const proceso = await getProcesoByToken(token);
    if (proceso && proceso.estado !== "cerrado") return proceso;
  }
  return getOrCreateGeneralProceso();
}

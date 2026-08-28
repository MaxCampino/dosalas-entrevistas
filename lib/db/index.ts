import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? process.env.DATABASE_URL_UNPOOLED;

if (!connectionString) {
  throw new Error("Falta DATABASE_URL / POSTGRES_URL en las variables de entorno.");
}

const sql = neon(connectionString);
export const db = drizzle(sql, { schema });

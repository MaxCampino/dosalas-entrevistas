import { eq } from "drizzle-orm";
import { get } from "@vercel/blob";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { responses } from "@/lib/db/schema";

export async function GET(_req: Request, props: RouteContext<"/api/admin/cv/[id]">) {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    return new Response("No autorizado", { status: 403 });
  }

  const { id } = await props.params;

  const response = await db.query.responses.findFirst({ where: eq(responses.applicantId, id) });
  if (!response) {
    return new Response("No encontrado", { status: 404 });
  }

  const result = await get(response.cvPathname, { access: "private" });
  if (!result || result.statusCode !== 200) {
    return new Response("No encontrado", { status: 404 });
  }

  return new Response(result.stream, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${response.cvFilename.replace(/"/g, "")}"`,
    },
  });
}

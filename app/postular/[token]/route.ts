import { NextResponse } from "next/server";
import { getProcesoByToken } from "@/lib/db/proceso-helpers";
import { PROCESO_TOKEN_COOKIE } from "@/lib/proceso-cookie";

export async function GET(req: Request, props: RouteContext<"/postular/[token]">) {
  const { token } = await props.params;
  const proceso = await getProcesoByToken(token);

  const url = new URL(req.url);

  if (!proceso || proceso.estado === "borrador") {
    url.pathname = "/";
    url.searchParams.set("proceso_invalido", "1");
    return NextResponse.redirect(url);
  }

  if (proceso.estado === "cerrado") {
    url.pathname = "/";
    url.searchParams.set("proceso_cerrado", "1");
    return NextResponse.redirect(url);
  }

  url.pathname = "/";
  url.search = "";
  const res = NextResponse.redirect(url);
  res.cookies.set(PROCESO_TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

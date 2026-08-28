import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = Boolean(req.auth);
  const isAdmin = Boolean(req.auth?.user?.isAdmin);

  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    if (!isAdmin) {
      return NextResponse.redirect(new URL("/acceso-denegado", req.url));
    }
  }

  if (pathname.startsWith("/cuestionario") && !isLoggedIn) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/cuestionario/:path*", "/admin/:path*"],
};

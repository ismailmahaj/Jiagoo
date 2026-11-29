import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { isStaffRole } from "@/lib/permissions";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const logged = !!req.auth;
  const isStaff = isStaffRole(req.auth?.user?.role);

  if (pathname.startsWith("/espace-donateur") || pathname.startsWith("/account")) {
    if (!logged) {
      const u = new URL("/connexion", req.url);
      u.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(u);
    }
  }

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (!logged) {
      const u = new URL("/connexion", req.url);
      u.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(u);
    }
    if (!isStaff) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  if (pathname.startsWith("/preview")) {
    if (!logged || !isStaff) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/espace-donateur/:path*",
    "/account/:path*",
    "/admin/:path*",
    "/api/admin/:path*",
    "/preview/:path*",
  ],
};

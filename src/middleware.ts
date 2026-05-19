import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const role = session?.user?.role;

  if (!session?.user) {
    const login = new URL("/login", req.nextUrl.origin);
    login.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(login);
  }

  if (
    pathname.startsWith("/clinician") &&
    role !== Role.CLINICIAN &&
    role !== Role.ADMIN
  ) {
    return NextResponse.redirect(new URL("/patient", req.nextUrl.origin));
  }

  if (pathname.startsWith("/patient") && role !== Role.PATIENT) {
    return NextResponse.redirect(new URL("/clinician", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/patient/:path*", "/clinician/:path*", "/visit/:path*"],
};

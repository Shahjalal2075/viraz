import { NextResponse } from "next/server";
import { AREA_ROLES, SESSION_COOKIE, homeFor } from "@/lib/auth/constants";
import { verifySessionToken } from "@/lib/auth/token";

// Fast, optimistic check only (cookie signature + role).
// The real check (user still active, correct role) happens again in lib/auth/dal.js.
export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    const res = NextResponse.redirect(url);
    if (token) res.cookies.delete(SESSION_COOKIE); // bad or expired cookie
    return res;
  }

  const prefix = Object.keys(AREA_ROLES).find(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
  if (prefix && !AREA_ROLES[prefix].includes(session.role)) {
    return NextResponse.redirect(new URL(homeFor(session.role), request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/vendor/:path*", "/delivery/:path*", "/account/:path*"],
};

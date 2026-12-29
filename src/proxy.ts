import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "cbh_admin_session";

function hasCookieShape(value: string | undefined): boolean {
  if (!value) return false;
  const dot = value.lastIndexOf(".");
  return dot > 16 && value.length - dot - 1 === 64;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/admin")) {
    if (pathname.startsWith("/api/admin/auth/")) {
      return NextResponse.next();
    }
    const cookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!hasCookieShape(cookie)) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") {
      return NextResponse.next();
    }
    const cookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!hasCookieShape(cookie)) {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

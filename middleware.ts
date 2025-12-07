import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "admin_session";

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  if (path === "/admin/login") return NextResponse.next();
  if (!path.startsWith("/admin")) return NextResponse.next();

  const cookie = req.cookies.get(COOKIE_NAME)?.value;

  if (!cookie) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};

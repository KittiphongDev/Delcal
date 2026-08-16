import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, readSession } from "@/lib/session";

const PROTECTED = ["/today", "/coach", "/ranking", "/profile"];
const AUTH_PAGES = ["/login", "/register"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const userId = await readSession(req.cookies.get(COOKIE_NAME)?.value);

  if (!userId && PROTECTED.some((p) => pathname.startsWith(p))) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    // Come back here after signing in.
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (userId && AUTH_PAGES.some((p) => pathname.startsWith(p))) {
    const url = req.nextUrl.clone();
    url.pathname = "/today";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/today/:path*",
    "/coach/:path*",
    "/ranking/:path*",
    "/profile/:path*",
    "/login",
    "/register",
  ],
};

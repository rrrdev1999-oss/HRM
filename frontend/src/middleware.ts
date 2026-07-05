import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const path = req.nextUrl.pathname;
  const isAuthed = !!req.auth;
  const isAppRoute = path.startsWith("/app");
  const isAuthRoute = path === "/login" || path === "/register";

  if (isAppRoute && !isAuthed) {
    const url = new URL("/login", req.url);
    return NextResponse.redirect(url);
  }
  if (isAuthRoute && isAuthed) {
    return NextResponse.redirect(new URL("/app/dashboard", req.url));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

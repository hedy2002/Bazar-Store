import { NextRequest, NextResponse } from "next/server";
import { getLocale, localeCookieName } from "@/lib/i18n";

export async function GET(request: NextRequest) {
  const requestedLocale = request.nextUrl.searchParams.get("locale") ?? undefined;
  const locale = getLocale(requestedLocale);
  if (locale !== requestedLocale) {
    return NextResponse.json({ error: "Unsupported locale." }, { status: 400 });
  }

  const returnTo = request.nextUrl.searchParams.get("returnTo") ?? "/";
  if (!returnTo.startsWith("/") || returnTo.startsWith("//") || returnTo.includes("\\")) {
    return NextResponse.json({ error: "Invalid return path." }, { status: 400 });
  }

  const response = NextResponse.redirect(new URL(returnTo, request.url));
  response.cookies.set(localeCookieName, locale, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

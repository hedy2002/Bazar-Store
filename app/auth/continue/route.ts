import { NextRequest, NextResponse } from "next/server";
import { canAccessAdmin } from "@/lib/auth";
import { getServerUser } from "@/lib/supabase-server";
import { getLocale, localeCookieName } from "@/lib/i18n";

export async function GET(request: NextRequest) {
  const user = await getServerUser();
  const locale = getLocale(request.cookies.get(localeCookieName)?.value);
  const destination = user && canAccessAdmin(user.email) ? "/admin" : user ? `/${locale}` : "/login";
  return NextResponse.redirect(new URL(destination, request.url));
}

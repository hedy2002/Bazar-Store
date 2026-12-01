import { NextRequest, NextResponse } from "next/server";
import { canAccessAdmin } from "@/lib/auth";
import { getServerUser } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  const user = await getServerUser();
  const destination = user && canAccessAdmin(user.email) ? "/admin" : user ? "/en" : "/login";
  return NextResponse.redirect(new URL(destination, request.url));
}

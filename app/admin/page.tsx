import { AdminDashboard } from "@/components/admin-dashboard";
import { redirect } from "next/navigation";
import { canAccessAdmin } from "@/lib/auth";
import { getServerUser } from "@/lib/supabase-server";
import { cookies } from "next/headers";
import { getDirection, getLocale, localeCookieName, messages } from "@/lib/i18n";

export const metadata = { title: "Admin | Bazar" };

export default async function AdminPage() {
  const cookieStore = await cookies();
  const locale = getLocale(cookieStore.get(localeCookieName)?.value);
  const user = await getServerUser();
  if (!user) redirect("/login?next=%2Fadmin");
  if (!canAccessAdmin(user.email)) redirect(`/${locale}`);

  return (
    <div lang={locale} dir={getDirection(locale)}>
      <AdminDashboard locale={locale} labels={messages[locale].admin} />
    </div>
  );
}

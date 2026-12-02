import Link from "next/link";
import { cookies } from "next/headers";
import { LoginForm } from "@/components/login-form";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { getDirection, getLocale, localeCookieName, messages } from "@/lib/i18n";

export default async function LoginPage() {
  const cookieStore = await cookies();
  const locale = getLocale(cookieStore.get(localeCookieName)?.value);
  const copy = messages[locale].login;
  return (
    <main lang={locale} dir={getDirection(locale)} className="min-h-screen bg-[#f7f7f1]">
      <div className="bg-forest px-4 py-2.5 text-center text-xs font-medium tracking-wide text-white">
        {copy.announcement}
      </div>

      <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link href={`/${locale}`} className="text-2xl font-black tracking-[-0.08em] text-forest">
          bazar<span className="text-lime">.</span>
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <LocaleSwitcher locale={locale} />
          <Link href={`/${locale}`} className="text-sm font-semibold text-ink/65 transition hover:text-forest">
            {copy.backToStore}
          </Link>
        </div>
      </header>

      <section className="mx-auto flex min-h-[calc(100vh-125px)] max-w-7xl items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md rounded-[2rem] border border-ink/5 bg-white p-7 shadow-[0_24px_70px_rgba(23,33,29,0.07)] sm:p-10">
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e7efdf] text-xl text-forest" aria-hidden="true">
            ↗
          </div>
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-forest">{copy.welcome}</p>
          <h1 className="text-3xl font-semibold tracking-[-0.045em]">{copy.title}</h1>
          <p className="mt-3 text-sm leading-6 text-ink/60">
            {copy.description}
          </p>
          <LoginForm labels={copy} />
          <p className="mt-7 border-t border-ink/10 pt-5 text-center text-xs leading-5 text-ink/50">
            {copy.protected}
          </p>
        </div>
      </section>
    </main>
  );
}

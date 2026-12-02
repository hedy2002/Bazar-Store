"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getLocaleHref, localeNames, storeLocales, type StoreLocale } from "@/lib/i18n";

export function LocaleSwitcher({ locale }: { locale: StoreLocale }) {
  const pathname = usePathname();
  const isStorefront = storeLocales.some((option) => pathname === `/${option}`);
  const languageLabel = locale === "ar" ? "اللغة" : locale === "ckb" ? "زمان" : "Language";

  return (
    <nav aria-label={languageLabel} dir="ltr" className="flex items-center gap-1 rounded-full bg-white p-1 text-xs font-semibold shadow-sm">
      {storeLocales.map((option) => {
        const returnTo = isStorefront ? `/${option}` : pathname;
        return (
          <Link
            key={option}
            href={getLocaleHref(option, returnTo)}
            aria-current={option === locale ? "page" : undefined}
            className={`rounded-full px-3 py-2 transition ${
              option === locale ? "bg-forest text-white" : "text-ink/60 hover:text-ink"
            }`}
          >
            {localeNames[option]}
          </Link>
        );
      })}
    </nav>
  );
}

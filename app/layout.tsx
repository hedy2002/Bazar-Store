import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PwaRegister } from "@/components/pwa-register";
import { getDirection, getLocale, localeCookieName } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bazar — thoughtful finds for everyday life",
  description: "Discover useful, well-made finds at Bazar.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Bazar", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icon-192.png" },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale = getLocale(cookieStore.get(localeCookieName)?.value);
  return (
    <html lang={locale} dir={getDirection(locale)}>
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}

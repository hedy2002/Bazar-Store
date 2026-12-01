import Link from "next/link";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f1]">
      <div className="bg-forest px-4 py-2.5 text-center text-xs font-medium tracking-wide text-white">
        A little something good, delivered to your door.
      </div>

      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/en" className="text-2xl font-black tracking-[-0.08em] text-forest">
          bazar<span className="text-lime">.</span>
        </Link>
        <Link href="/en" className="text-sm font-semibold text-ink/65 transition hover:text-forest">
          Back to the store
        </Link>
      </header>

      <section className="mx-auto flex min-h-[calc(100vh-125px)] max-w-7xl items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md rounded-[2rem] border border-ink/5 bg-white p-7 shadow-[0_24px_70px_rgba(23,33,29,0.07)] sm:p-10">
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e7efdf] text-xl text-forest" aria-hidden="true">
            ↗
          </div>
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-forest">WELCOME BACK</p>
          <h1 className="text-3xl font-semibold tracking-[-0.045em]">Sign in to Bazar</h1>
          <p className="mt-3 text-sm leading-6 text-ink/60">
            Sign in to browse the collection and manage your orders. Store owners can use their authorized account to open the admin dashboard.
          </p>
          <LoginForm />
          <p className="mt-7 border-t border-ink/10 pt-5 text-center text-xs leading-5 text-ink/50">
            Your account is protected by secure authentication.
          </p>
        </div>
      </section>
    </main>
  );
}

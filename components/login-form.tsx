"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import type { LoginCopy } from "@/lib/i18n";

export function LoginForm({ labels }: { labels: LoginCopy }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        const code = error.code ?? `http_${error.status ?? "unknown"}`;
        console.error("Supabase password sign-in failed.", {
          status: error.status,
          code,
          message: error.message,
        });
        if (error.code === "email_not_confirmed") {
          setMessage(labels.confirmEmail);
        } else if (error.code === "invalid_credentials" || error.status === 400) {
          setMessage(labels.invalidCredentials);
        } else {
          setMessage(labels.authError.replace("{code}", code));
        }
        return;
      }

      router.replace("/auth/continue");
    } catch (error) {
      console.error("Could not sign in.", error);
      setMessage(labels.unavailable);
    } finally {
      setBusy(false);
    }
  }

  async function sendSignInLink() {
    setBusy(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) {
        console.error("Could not send sign-in link.", error);
        setMessage(labels.linkError);
        return;
      }
      setMessage(labels.linkSent);
    } catch (error) {
      console.error("Could not send sign-in link.", error);
      setMessage(labels.linkError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8">
      <form onSubmit={submit} className="space-y-5">
        <label className="block text-sm font-medium">
          {labels.email}
          <input
            required
            type="email"
            autoComplete="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3.5 outline-none transition placeholder:text-ink/35 focus:border-forest focus:ring-4 focus:ring-forest/10"
          />
        </label>

        <label className="block text-sm font-medium">
          {labels.password}
          <input
            required
            type="password"
            autoComplete="current-password"
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3.5 outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10"
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-forest px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#164535] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? labels.signingIn : labels.signIn}
        </button>
      </form>

      <div className="my-6 flex items-center gap-4 text-xs text-ink/40">
        <span className="h-px flex-1 bg-ink/10" />
        {labels.or}
        <span className="h-px flex-1 bg-ink/10" />
      </div>

      <button
        type="button"
        disabled={busy || !email.trim()}
        onClick={sendSignInLink}
        className="w-full rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-semibold text-forest transition hover:border-forest/40 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? labels.pleaseWait : labels.emailLink}
      </button>
      {message && (
        <p role="status" aria-live="polite" className="mt-4 rounded-xl bg-[#f7f7f1] px-4 py-3 text-sm text-ink/70">
          {message}
        </p>
      )}
    </div>
  );
}

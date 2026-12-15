"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export function SignUpForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    if (password.length < 8) {
      setError("Şifre en az 8 karakter olmalı.");
      return;
    }

    startTransition(() => {
      void (async () => {
        try {
          await authClient.signUp.email({ name, email, password });
          const requested = new URLSearchParams(window.location.search).get("redirectTo");
          const destination = requested?.startsWith("/") && !requested.startsWith("//") ? requested : "/dashboard";
          router.replace(destination);
          router.refresh();
        } catch {
          setError("Hesap oluşturulamadı. E-posta adresini kontrol et veya farklı bir adres dene.");
        }
      })();
    });
  }

  return <form onSubmit={submit} className="mt-8 space-y-5">
    <div>
      <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-200">Ad soyad / Full name</label>
      <input id="name" name="name" type="text" autoComplete="name" minLength={2} maxLength={120} required className="w-full rounded-xl border border-white/10 bg-white/[.06] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400" placeholder="Adın Soyadın" />
    </div>
    <div>
      <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-200">E-posta / Email</label>
      <input id="email" name="email" type="email" autoComplete="email" required className="w-full rounded-xl border border-white/10 bg-white/[.06] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400" placeholder="name@example.com" />
    </div>
    <div>
      <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-200">Şifre / Password</label>
      <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="w-full rounded-xl border border-white/10 bg-white/[.06] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400" placeholder="En az 8 karakter" />
    </div>
    {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
    <button disabled={pending} className="w-full rounded-xl bg-violet-500 px-5 py-3.5 font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60">{pending ? "Hesap oluşturuluyor..." : "Ücretsiz hesap oluştur"}</button>
    <p className="text-center text-sm text-slate-400">Zaten hesabın var mı? <Link className="font-semibold text-violet-300 hover:text-violet-200" href="/auth/sign-in">Giriş yap</Link></p>
  </form>;
}

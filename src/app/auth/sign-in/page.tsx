import Link from "next/link";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata = { title: "Sign in | NEXORA" };

export default function SignInPage() {
  return <main className="grid min-h-screen place-items-center px-6 py-16">
    <section className="glass w-full max-w-md rounded-3xl p-8 sm:p-10">
      <Link href="/en" className="font-[Manrope] text-xl font-extrabold tracking-[.2em]">NEXORA<span className="text-violet-400">.</span></Link>
      <p className="mt-8 text-xs font-bold tracking-[.2em] text-violet-300">WELCOME BACK</p>
      <h1 className="mt-3 font-[Manrope] text-3xl font-bold">Hesabına giriş yap</h1>
      <p className="mt-3 text-sm leading-6 text-slate-400">Öğrenme yolculuğuna kaldığın yerden devam et.</p>
      <SignInForm />
    </section>
  </main>;
}

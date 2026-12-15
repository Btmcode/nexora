import Link from "next/link";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata = { title: "Create account | NEXORA" };

export default function SignUpPage() {
  return <main className="grid min-h-screen place-items-center px-6 py-16">
    <section className="glass w-full max-w-md rounded-3xl p-8 sm:p-10">
      <Link href="/en" className="font-[Manrope] text-xl font-extrabold tracking-[.2em]">NEXORA<span className="text-violet-400">.</span></Link>
      <p className="mt-8 text-xs font-bold tracking-[.2em] text-violet-300">START YOUR JOURNEY</p>
      <h1 className="mt-3 font-[Manrope] text-3xl font-bold">NEXORA hesabı oluştur</h1>
      <p className="mt-3 text-sm leading-6 text-slate-400">Ücretsiz hesabını oluştur ve öğrenme alanını keşfet.</p>
      <SignUpForm />
    </section>
  </main>;
}

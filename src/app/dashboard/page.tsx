import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth/server";
import { db } from "@/db";
import { appUsers } from "@/db/schema";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { getActor } from "@/lib/auth/authorization";

export const metadata = { title: "Dashboard | NEXORA" };

async function DashboardContent() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/auth/sign-in");

  await db.insert(appUsers).values({
    authUserId: session.user.id,
    email: session.user.email,
    displayName: session.user.name,
    locale: "en"
  }).onConflictDoUpdate({
    target: appUsers.authUserId,
    set: {
      email: session.user.email,
      displayName: session.user.name,
      updatedAt: new Date()
    }
  });

  const actor = await getActor();
  return <section className="py-16">
    <p className="text-xs font-bold tracking-[.22em] text-violet-300">LEARNER SPACE</p>
    <h1 className="mt-4 font-[Manrope] text-4xl font-bold">Hoş geldin, {session.user.name || "öğrenci"}.</h1>
    <p className="mt-4 max-w-2xl leading-7 text-slate-400">Kayıt olduğun derslere My Learning alanından devam edebilir, tamamladığın dersleri takip edebilirsin. Yeni öğrenme araçları geliştirilmeye devam ediyor.</p>
    <div className="mt-8 flex flex-wrap gap-3"><Link href="/dashboard/learning" className="rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-200">My Learning</Link>{actor?.roles.includes("admin") ? <Link href="/dashboard/admin" className="rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white">Admin Console</Link> : null}{actor?.roles.some(role => role === "admin" || role === "instructor") ? <Link href="/dashboard/instructor" className="rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-200">Course Studio</Link> : null}</div>
    <div className="glass mt-10 rounded-3xl p-7">
      <p className="text-sm text-slate-400">Hesap</p>
      <p className="mt-2 text-lg font-semibold">{session.user.email}</p>
      <p className="mt-5 text-xs text-slate-500">Kişisel öğrenme paneli — geliştirme aşamasında</p>
    </div>
  </section>;
}

export default function DashboardPage() {
  return <main className="min-h-screen px-6 py-10">
    <div className="mx-auto max-w-6xl">
      <header className="flex items-center justify-between border-b border-white/10 pb-6">
        <Link href="/en" className="font-[Manrope] text-xl font-extrabold tracking-[.2em]">NEXORA<span className="text-violet-400">.</span></Link>
        <SignOutButton />
      </header>
      <Suspense fallback={<p className="py-16 text-slate-400">Öğrenme alanın hazırlanıyor...</p>}>
        <DashboardContent />
      </Suspense>
    </div>
  </main>;
}

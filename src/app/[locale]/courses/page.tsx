import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and, desc } from "drizzle-orm";
import { db } from "@/db";
import { courses } from "@/db/schema";

const locales = ["en", "tr"] as const;

export default async function CoursesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!locales.includes(locale as (typeof locales)[number])) notFound();

  const isTurkish = locale === "tr";
  const items = await db.select().from(courses)
    .where(and(eq(courses.language, locale), eq(courses.status, "published")))
    .orderBy(desc(courses.createdAt));

  return <main className="min-h-screen px-6 py-12">
    <div className="mx-auto max-w-7xl">
      <header className="flex items-center justify-between">
        <Link href={`/${locale}`} className="font-[Manrope] text-xl font-extrabold tracking-[.2em]">NEXORA<span className="text-violet-400">.</span></Link>
        <Link href={`/${locale}`} className="text-sm text-slate-400 hover:text-white">{isTurkish ? "Ana sayfa" : "Home"} ↗</Link>
      </header>
      <section className="py-16">
        <p className="text-xs font-bold tracking-[.22em] text-violet-300">{isTurkish ? "ÖĞRENME KATALOĞU" : "LEARNING CATALOG"}</p>
        <h1 className="mt-4 font-[Manrope] text-4xl font-bold sm:text-5xl">{isTurkish ? "Yeni bir şey keşfet." : "Discover something new."}</h1>
        <p className="mt-5 max-w-2xl leading-7 text-slate-400">{isTurkish ? "NEXORA öğrenme yolculuğuna açık kurslarla başla. Yeni içerikler topluluk katkılarıyla eklenecek." : "Start your NEXORA learning journey with open courses. New content will grow through community contributions."}</p>
        {items.length === 0 ? <div className="glass mt-12 rounded-3xl p-10 text-center text-slate-400">{isTurkish ? "Henüz yayınlanmış kurs yok. Yakında burada olacağız." : "No published courses yet. Check back soon."}</div> :
          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{items.map(course => <article key={course.id} className="glass rounded-3xl p-7 transition hover:-translate-y-1 hover:border-violet-300/40">
            <div className="flex items-center justify-between"><span className="rounded-full bg-violet-400/10 px-3 py-1 text-xs font-semibold text-violet-200">{isTurkish ? ({ beginner: "Başlangıç", intermediate: "Orta seviye", advanced: "İleri seviye" } as const)[course.level] : ({ beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const)[course.level]}</span><span className="text-xs text-slate-500">{isTurkish ? "Ücretsiz" : "Free"}</span></div>
            <h2 className="mt-7 text-xl font-bold">{course.title}</h2>
            <p className="mt-3 min-h-16 leading-7 text-slate-400">{course.description}</p>
            <Link href={`/${locale}/courses/${course.slug}`} className="mt-8 inline-flex rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-400">{isTurkish ? "Kursu incele" : "Explore course"} ↗</Link>
          </article>)}</div>
        }
      </section>
    </div>
  </main>;
}

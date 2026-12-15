import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { courses, courseModules, lessons } from "@/db/schema";
import { EnrollmentButton } from "@/components/courses/enrollment-button";

const locales = ["en", "tr"] as const;

export default async function CourseDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!locales.includes(locale as (typeof locales)[number])) notFound();

  const isTurkish = locale === "tr";
  const [course] = await db.select().from(courses).where(and(
    eq(courses.slug, slug),
    eq(courses.language, locale),
    eq(courses.status, "published")
  )).limit(1);

  if (!course) notFound();

  const modules = await db.select().from(courseModules)
    .where(eq(courseModules.courseId, course.id))
    .orderBy(asc(courseModules.position));

  const moduleIds = modules.map(module => module.id);
  const courseLessons = moduleIds.length
    ? await db.select().from(lessons).where(inArray(lessons.moduleId, moduleIds)).orderBy(asc(lessons.position))
    : [];

  const totalDuration = courseLessons.reduce((total, lesson) => total + lesson.durationMinutes, 0);\n  const levelLabel = isTurkish\n    ? ({ beginner: "BAŞLANGIÇ SEVİYESİ", intermediate: "ORTA SEVİYE", advanced: "İLERİ SEVİYE" } as const)[course.level]\n    : ({ beginner: "BEGINNER LEVEL", intermediate: "INTERMEDIATE LEVEL", advanced: "ADVANCED LEVEL" } as const)[course.level];\n\n  return <main className="min-h-screen px-6 py-12">
    <div className="mx-auto max-w-5xl">
      <Link href={`/${locale}/courses`} className="text-sm text-slate-400 hover:text-white">← {isTurkish ? "Kurs kataloğu" : "Course catalog"}</Link>
      <section className="glass mt-8 rounded-[2rem] p-8 sm:p-12">
        <span className="rounded-full bg-violet-400/10 px-3 py-1 text-xs font-semibold text-violet-200">{levelLabel}</span>
        <h1 className="mt-6 max-w-3xl font-[Manrope] text-4xl font-extrabold leading-tight sm:text-5xl">{course.title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">{course.description}</p>
        <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-slate-400"><span>◷ {isTurkish ? `Yaklaşık ${totalDuration} dakika` : `About ${totalDuration} minutes`}</span><span>✳ {isTurkish ? "Ücretsiz" : "Free"}</span></div>
        <div className="mt-10"><EnrollmentButton slug={course.slug} locale={locale as "en" | "tr"} /></div>
      </section>
      <section className="py-14">
        <p className="text-xs font-bold tracking-[.22em] text-violet-300">{isTurkish ? "KURS İÇERİĞİ" : "COURSE CONTENT"}</p>
        <h2 className="mt-3 font-[Manrope] text-2xl font-bold">{isTurkish ? "Bu kursta neler öğreneceksin?" : "What you'll learn"}</h2>
        <div className="mt-8 space-y-4">{modules.map(module => <article key={module.id} className="glass rounded-2xl p-6">
          <h3 className="text-lg font-semibold">{module.position + 1}. {module.title}</h3>
          {module.description && <p className="mt-2 text-sm text-slate-400">{module.description}</p>}
          <ol className="mt-5 space-y-3">{courseLessons.filter(lesson => lesson.moduleId === module.id).map((lesson,i)=><li key={lesson.id} className="flex items-center justify-between gap-4 border-t border-white/10 pt-3 text-sm"><span className="text-slate-200">{i+1}. {lesson.title}</span><span className="shrink-0 text-xs text-slate-500">{lesson.durationMinutes} min {lesson.isPreview ? "· Preview" : ""}</span></li>)}</ol>
        </article>)}</div>
      </section>
    </div>
  </main>;
}

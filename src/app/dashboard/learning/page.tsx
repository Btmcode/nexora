import Link from "next/link";
import { redirect } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { courses, courseInstructors, courseModules, enrollments, lessonProgress, lessons } from "@/db/schema";
import { getActor } from "@/lib/auth/authorization";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Learning | NEXORA" };

export default async function LearningPage() {
  const actor = await getActor();
  if (!actor) redirect("/auth/sign-in?redirectTo=%2Fdashboard%2Flearning");

  const enrolled = await db.select({
    enrollmentId: enrollments.id,
    courseId: courses.id,
    title: courses.title,
    slug: courses.slug,
    language: courses.language,
    enrolledAt: enrollments.enrolledAt
  }).from(enrollments)
    .innerJoin(courses, eq(courses.id, enrollments.courseId))
    .where(and(eq(enrollments.userId, actor.id), inArray(enrollments.status, ["active", "completed"])))
    .orderBy(asc(enrollments.enrolledAt));

  const courseIds = enrolled.map(item => item.courseId);
  const modules = courseIds.length
    ? await db.select({ id: courseModules.id, courseId: courseModules.courseId })
      .from(courseModules).where(inArray(courseModules.courseId, courseIds))
    : [];
  const moduleIds = modules.map(item => item.id);
  const lessonRows = moduleIds.length
    ? await db.select({ id: lessons.id, moduleId: lessons.moduleId })
      .from(lessons).where(inArray(lessons.moduleId, moduleIds))
    : [];
  const enrollmentIds = enrolled.map(item => item.enrollmentId);
  const progressRows = enrollmentIds.length
    ? await db.select({ enrollmentId: lessonProgress.enrollmentId, lessonId: lessonProgress.lessonId, completed: lessonProgress.completed })
      .from(lessonProgress).where(inArray(lessonProgress.enrollmentId, enrollmentIds))
    : [];

  return <main className="min-h-screen px-6 py-10"><div className="mx-auto max-w-6xl">
    <header className="flex items-center justify-between border-b border-white/10 pb-6">
      <Link href="/en" className="font-[Manrope] text-xl font-extrabold tracking-[.2em]">NEXORA<span className="text-violet-400">.</span></Link>
      <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white">← Dashboard</Link>
    </header>
    <section className="py-12">
      <p className="text-xs font-bold tracking-[.22em] text-violet-300">LEARNER SPACE</p>
      <h1 className="mt-3 font-[Manrope] text-4xl font-bold">My Learning</h1>
      <p className="mt-3 text-slate-400">Continue your enrolled courses and keep track of completed lessons.</p>
      {enrolled.length === 0 ? <div className="glass mt-10 rounded-3xl p-8"><h2 className="text-xl font-semibold">Your learning journey starts here.</h2><p className="mt-3 text-slate-400">You have not enrolled in a course yet.</p><Link href="/en/courses" className="mt-6 inline-flex rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white">Explore courses</Link></div> :
      <div className="mt-8 grid gap-5 md:grid-cols-2">{enrolled.map(item => {
        const courseModuleIds = modules.filter(module => module.courseId === item.courseId).map(module => module.id);
        const courseLessonIds = lessonRows.filter(lesson => courseModuleIds.includes(lesson.moduleId)).map(lesson => lesson.id);
        const completed = progressRows.filter(row => row.enrollmentId === item.enrollmentId && row.completed).length;
        const total = courseLessonIds.length;
        const percent = total ? Math.round(completed / total * 100) : 0;
        return <article key={item.enrollmentId} className="glass rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3"><span className="rounded-full bg-violet-400/10 px-3 py-1 text-xs font-semibold text-violet-200">{item.language.toUpperCase()}</span><span className="text-xs text-slate-500">{completed}/{total} lessons</span></div>
          <h2 className="mt-5 text-xl font-bold">{item.title}</h2>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-violet-400 transition-all" style={{ width: percent + "%" }} /></div>
          <p className="mt-2 text-xs text-slate-400">{percent}% complete</p>
          <Link href={`/dashboard/learning/${item.courseId}`} className="mt-6 inline-flex rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Continue learning →</Link>
        </article>;
      })}</div>}
    </section>
  </div></main>;
}

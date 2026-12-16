import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { courses, courseModules, enrollments, lessonProgress, lessons } from "@/db/schema";
import { getActor } from "@/lib/auth/authorization";
import { LessonProgressToggle } from "@/components/learning/lesson-progress-toggle";
import { AiInstructorChat } from "@/components/learning/ai-instructor-chat";

export const dynamic = "force-dynamic";

export default async function LearningCoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const actor = await getActor();
  if (!actor) redirect("/auth/sign-in?redirectTo=%2Fdashboard%2Flearning");
  const { courseId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(courseId)) notFound();

  const [enrollment] = await db.select({ id: enrollments.id })
    .from(enrollments).where(and(
      eq(enrollments.userId, actor.id),
      eq(enrollments.courseId, courseId),
      inArray(enrollments.status, ["active", "completed"])
    )).limit(1);
  if (!enrollment) redirect("/dashboard/learning");

  const [course] = await db.select({ id: courses.id, title: courses.title, description: courses.description, language: courses.language })
    .from(courses).where(eq(courses.id, courseId)).limit(1);
  if (!course) notFound();

  const modules = await db.select().from(courseModules).where(eq(courseModules.courseId, courseId)).orderBy(asc(courseModules.position));
  const moduleIds = modules.map(module => module.id);
  const lessonRows = moduleIds.length
    ? await db.select().from(lessons).where(inArray(lessons.moduleId, moduleIds)).orderBy(asc(lessons.position))
    : [];
  const progressRows = await db.select({ lessonId: lessonProgress.lessonId, completed: lessonProgress.completed })
    .from(lessonProgress).where(eq(lessonProgress.enrollmentId, enrollment.id));
  const completedIds = new Set(progressRows.filter(row => row.completed).map(row => row.lessonId));
  const completedCount = completedIds.size;
  const percent = lessonRows.length ? Math.round(completedCount / lessonRows.length * 100) : 0;

  return <main className="min-h-screen px-6 py-10"><div className="mx-auto max-w-5xl">
    <header className="flex items-center justify-between border-b border-white/10 pb-6"><Link href="/en" className="font-[Manrope] text-xl font-extrabold tracking-[.2em]">NEXORA<span className="text-violet-400">.</span></Link><Link href="/dashboard/learning" className="text-sm text-slate-400">← My Learning</Link></header>
    <section className="py-10"><p className="text-xs font-bold tracking-[.22em] text-violet-300">YOUR COURSE</p><h1 className="mt-3 font-[Manrope] text-4xl font-bold">{course.title}</h1>{course.description ? <p className="mt-4 max-w-3xl leading-7 text-slate-400">{course.description}</p> : null}
      <div className="mt-7"><div className="flex justify-between text-xs text-slate-400"><span>Course progress</span><span>{completedCount}/{lessonRows.length} lessons · {percent}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-violet-400" style={{ width: percent + "%" }} /></div></div>
    </section>
    <div className="space-y-5 pb-16">{modules.map(module => <section key={module.id} className="glass rounded-3xl p-6"><h2 className="text-xl font-semibold">{module.position + 1}. {module.title}</h2>{module.description ? <p className="mt-2 text-sm text-slate-400">{module.description}</p> : null}
      <div className="mt-5 space-y-4">{lessonRows.filter(lesson => lesson.moduleId === module.id).map((lesson,index) => <article key={lesson.id} className="rounded-2xl border border-white/10 bg-slate-950/30 p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{index + 1}. {lesson.title}</h3><p className="mt-1 text-xs text-slate-500">{lesson.durationMinutes} min</p></div><LessonProgressToggle lessonId={lesson.id} initialCompleted={completedIds.has(lesson.id)} /></div>{lesson.content ? <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-300">{lesson.content}</div> : <p className="mt-4 text-sm text-slate-500">Lesson content will be added by the instructor.</p>}<AiInstructorChat lessonId={lesson.id} /></article>)}</div>
    </section>)}</div>
  </div></main>;
}

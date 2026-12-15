import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { courseInstructors, courses, courseModules, lessons } from "@/db/schema";
import { getActor } from "@/lib/auth/authorization";
import { CourseCreateForm } from "@/components/instructor/course-create-form";
import { CourseEditorCard } from "@/components/instructor/course-editor-card";

export const dynamic = "force-dynamic";
export const metadata = { title: "Course Studio | NEXORA" };

export default async function InstructorPage() {
  const actor = await getActor();
  if (!actor) redirect("/auth/sign-in?redirectTo=%2Fdashboard%2Finstructor");
  if (!actor.roles.some(role => role === "admin" || role === "instructor")) redirect("/dashboard");
  const owned = actor.roles.includes("admin")
    ? await db.select().from(courses).orderBy(asc(courses.createdAt))
    : await db.select({ id: courses.id, slug: courses.slug, title: courses.title, description: courses.description, language: courses.language, level: courses.level, status: courses.status, createdAt: courses.createdAt, updatedAt: courses.updatedAt })
      .from(courses).innerJoin(courseInstructors, eq(courseInstructors.courseId, courses.id))
      .where(eq(courseInstructors.userId, actor.id)).orderBy(asc(courses.createdAt));

  const courseIds = owned.map(course => course.id);
  const moduleRows = courseIds.length ? await db.select().from(courseModules).where(inArray(courseModules.courseId, courseIds)).orderBy(asc(courseModules.position)) : [];
  const moduleIds = moduleRows.map(module => module.id);
  const lessonRows = moduleIds.length ? await db.select().from(lessons).where(inArray(lessons.moduleId, moduleIds)).orderBy(asc(lessons.position)) : [];

  return <main className="min-h-screen px-6 py-10"><div className="mx-auto max-w-6xl">
    <header className="flex items-center justify-between border-b border-white/10 pb-6">
      <Link href="/en" className="font-[Manrope] text-xl font-extrabold tracking-[.2em]">NEXORA<span className="text-violet-400">.</span></Link>
      <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white">← Dashboard</Link>
    </header>
    <section className="py-12"><p className="text-xs font-bold tracking-[.22em] text-violet-300">INSTRUCTOR WORKSPACE</p>
      <h1 className="mt-3 font-[Manrope] text-4xl font-bold">Course Studio</h1>
      <p className="mt-3 text-slate-400">Create draft courses and prepare structured learning content. Add modules and lessons, then publish your course when it is ready.</p>
      <CourseCreateForm locale="en" />
      <h2 className="mt-12 text-2xl font-bold">Your courses</h2>
      <div className="mt-5 space-y-4">{owned.length ? owned.map(course => <CourseEditorCard key={course.id} course={course} modules={moduleRows.filter(module => module.courseId === course.id).map(module => ({ id: module.id, title: module.title, position: module.position, lessons: lessonRows.filter(lesson => lesson.moduleId === module.id).map(lesson => ({ id: lesson.id, title: lesson.title, durationMinutes: lesson.durationMinutes, isPreview: lesson.isPreview })) }))} />) : <p className="glass rounded-2xl p-6 text-slate-400">No courses yet. Create your first draft above.</p>}</div>
        <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">{course.status}</span>
      </article>) : <p className="glass rounded-2xl p-6 text-slate-400">No courses yet. Create your first draft above.</p>}</div>
    </section>
  </div></main>;
}

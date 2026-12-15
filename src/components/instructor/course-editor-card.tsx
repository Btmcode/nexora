"use client";

import { useState } from "react";

type Lesson = { id: string; title: string; durationMinutes: number; isPreview: boolean };
type Module = { id: string; title: string; position: number; lessons: Lesson[] };
type Course = { id: string; title: string; slug: string; language: string; level: string; status: string };

export function CourseEditorCard({ course, modules }: { course: Course; modules: Module[] }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function send(url: string, method: string, body: unknown) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Request failed");
      setMessage("Saved successfully.");
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Request failed");
    } finally { setBusy(false); }
  }
  return <article className="glass rounded-3xl p-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><h3 className="text-lg font-semibold">{course.title}</h3><p className="mt-1 text-xs text-slate-500">{course.slug} · {course.language} · {course.level}</p></div>
      <div className="flex items-center gap-3"><span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">{course.status}</span>
        <button disabled={busy} onClick={() => send(`/api/instructor/courses/${course.id}`, "PATCH", { status: course.status === "published" ? "draft" : "published" })} className="rounded-xl border border-violet-300/30 px-3 py-2 text-xs font-semibold text-violet-200 disabled:opacity-50">{course.status === "published" ? "Unpublish" : "Publish"}</button>
      </div>
    </div>
    <div className="mt-6 border-t border-white/10 pt-5">
      <h4 className="text-sm font-semibold">Course structure</h4>
      <div className="mt-4 space-y-4">{modules.map(module => <section key={module.id} className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
        <h5 className="font-medium">{module.position + 1}. {module.title}</h5>
        <ul className="mt-3 space-y-2">{module.lessons.map((lesson, index) => <li key={lesson.id} className="flex flex-wrap justify-between gap-2 text-sm text-slate-400"><span>{index + 1}. {lesson.title}{lesson.isPreview ? " · Preview" : ""}</span><span>{lesson.durationMinutes} min</span></li>)}</ul>
        <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); void send(`/api/instructor/modules/${module.id}/lessons`, "POST", { title: data.get("title"), content: data.get("content"), durationMinutes: Number(data.get("durationMinutes") || 0), position: module.lessons.length, isPreview: data.get("isPreview") === "on" }); }}>
          <input name="title" required maxLength={240} placeholder="Lesson title" className="rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white" />
          <input name="durationMinutes" type="number" min="0" max="1440" placeholder="Duration (minutes)" className="rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white" />
          <textarea name="content" rows={2} placeholder="Lesson content (plain text for now)" className="rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white sm:col-span-2" />
          <label className="flex items-center gap-2 text-xs text-slate-400"><input type="checkbox" name="isPreview" /> Public preview lesson</label>
          <button disabled={busy} className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Add lesson</button>
        </form>
      </section>)}</div>
      <form className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); void send(`/api/instructor/courses/${course.id}/modules`, "POST", { title: data.get("title"), description: data.get("description"), position: modules.length }); }}>
        <input name="title" required maxLength={240} placeholder="New module title" className="rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white" />
        <input name="description" placeholder="Short description" className="rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white" />
        <button disabled={busy} className="rounded-xl bg-violet-500 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Add module</button>
      </form>
      <p aria-live="polite" className="mt-3 text-xs text-slate-400">{busy ? "Saving..." : message}</p>
    </div>
  </article>;
}

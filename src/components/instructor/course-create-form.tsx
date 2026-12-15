"use client";

import { useState } from "react";

export function CourseCreateForm({ locale }: { locale: "en" | "tr" }) {
  const tr = locale === "tr";
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(formData: FormData) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/instructor/courses", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.get("title"), slug: formData.get("slug"),
          description: formData.get("description"), language: formData.get("language"),
          level: formData.get("level")
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Request failed");
      setMessage(tr ? "Taslak kurs oluşturuldu." : "Draft course created.");
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Request failed");
    } finally { setBusy(false); }
  }
  return <form action={submit} className="glass mt-8 grid gap-4 rounded-3xl p-6 sm:grid-cols-2">
    <h2 className="text-xl font-bold sm:col-span-2">{tr ? "Yeni kurs oluştur" : "Create a course"}</h2>
    <label className="grid gap-2 text-sm text-slate-300">{tr ? "Kurs başlığı" : "Course title"}<input name="title" required maxLength={240} className="rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white" /></label>
    <label className="grid gap-2 text-sm text-slate-300">Slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={160} placeholder="intro-to-design" className="rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white" /></label>
    <label className="grid gap-2 text-sm text-slate-300 sm:col-span-2">{tr ? "Açıklama" : "Description"}<textarea name="description" rows={3} maxLength={10000} className="rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white" /></label>
    <label className="grid gap-2 text-sm text-slate-300">{tr ? "Dil" : "Language"}<select name="language" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3"><option value="en">English</option><option value="tr">Türkçe</option></select></label>
    <label className="grid gap-2 text-sm text-slate-300">{tr ? "Seviye" : "Level"}<select name="level" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
    <div className="flex items-center gap-4 sm:col-span-2"><button disabled={busy} className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy ? (tr ? "Oluşturuluyor..." : "Creating...") : (tr ? "Taslak oluştur" : "Create draft")}</button><p aria-live="polite" className="text-sm text-slate-400">{message}</p></div>
  </form>;
}

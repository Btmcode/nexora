"use client";

import { useState } from "react";

export function LessonProgressToggle({ lessonId, initialCompleted }: { lessonId: string; initialCompleted: boolean }) {
  const [completed, setCompleted] = useState(initialCompleted);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/learning/lessons/${lessonId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !completed })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Progress could not be saved.");
      setCompleted(result.completed === true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Progress could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="flex flex-col items-end gap-1"><button type="button" disabled={busy} onClick={() => void toggle()} aria-pressed={completed} className={`rounded-xl px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${completed ? "bg-emerald-400/15 text-emerald-200" : "border border-white/15 text-slate-300 hover:bg-white/10"}`}>{busy ? "Saving..." : completed ? "✓ Completed" : "Mark complete"}</button>{error ? <span role="alert" className="max-w-40 text-right text-xs text-rose-300">{error}</span> : null}</div>;
}

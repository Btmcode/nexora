"use client";

import { FormEvent, useState } from "react";

export function AiInstructorChat({ lessonId }: { lessonId: string }) {
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim() || busy) return;
    setBusy(true);
    setError("");
    setAnswer("");
    try {
      const response = await fetch("/api/ai/instructor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, message: message.trim() })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The AI instructor could not respond.");
      setAnswer(typeof result.answer === "string" ? result.answer : "");
      setMessage("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The AI instructor could not respond.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="mt-5 rounded-2xl border border-violet-400/20 bg-violet-400/5 p-4">
    <div className="flex items-center gap-2"><span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-xl bg-violet-400/15 text-violet-200">✦</span><div><h4 className="text-sm font-semibold text-white">NEXORA AI Instructor</h4><p className="text-xs text-slate-400">Ask a question about this lesson</p></div></div>
    <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor={`ai-question-${lessonId}`}>Your question</label>
      <input id={`ai-question-${lessonId}`} value={message} onChange={event => setMessage(event.target.value)} maxLength={4000} placeholder="What would you like explained?" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-violet-400/60" />
      <button type="submit" disabled={busy || !message.trim()} className="rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Thinking..." : "Ask instructor"}</button>
    </form>
    {error ? <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p> : null}
    {answer ? <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/50 p-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-violet-200">AI instructor response</p><p className="whitespace-pre-wrap text-sm leading-7 text-slate-200">{answer}</p></div> : null}
    <p className="mt-3 text-[11px] leading-5 text-slate-500">AI-generated educational guidance. Verify important information against the course material.</p>
  </section>;
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function EnrollmentButton({ slug, locale }: { slug: string; locale: "en" | "tr" }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [enrolled, setEnrolled] = useState(false);

  async function enroll() {
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/courses/${encodeURIComponent(slug)}/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale })
      });
      if (response.status === 401) {
        router.push(`/auth/sign-in?redirectTo=${encodeURIComponent(`/${locale}/courses/${slug}`)}`);
        return;
      }
      if (!response.ok) throw new Error("enrollment_failed");
      setEnrolled(true);
      router.refresh();
    } catch {
      setError(locale === "tr" ? "Kayıt sırasında bir sorun oluştu. Tekrar dene." : "We couldn't enroll you. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return <div>
    <button onClick={enroll} disabled={pending || enrolled} className="rounded-xl bg-violet-500 px-6 py-3.5 font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60">{enrolled ? (locale === "tr" ? "Kursa kaydoldun ✓" : "Enrolled ✓") : pending ? (locale === "tr" ? "Kaydediliyor..." : "Enrolling...") : (locale === "tr" ? "Kursa ücretsiz kaydol" : "Enroll for free")}</button>
    {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
  </div>;
}

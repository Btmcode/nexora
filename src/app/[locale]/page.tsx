import { notFound } from "next/navigation";
import { LandingPage } from "@/components/landing-page";

const locales = ["en", "tr"] as const;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!locales.includes(locale as (typeof locales)[number])) notFound();
  return <LandingPage locale={locale as (typeof locales)[number]} />;
}

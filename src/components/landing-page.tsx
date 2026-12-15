type Locale = "en" | "tr";

const copy = {
  en: {
    badge: "OPEN KNOWLEDGE. SHARED FUTURE.",
    nav: ["Vision", "Experience", "Open source"],
    join: "Join the project",
    titleA: "Learn beyond",
    titleB: "boundaries.",
    intro: "A new kind of digital learning space. Connect knowledge, intelligent tools, and immersive experiences — built openly, together.",
    explore: "Explore NEXORA",
    contribute: "Contribute on GitHub",
    stats: [["Open", "by design"], ["Global", "from day one"], ["Human", "at the center"]],
    eyebrow: "A SHARED VISION",
    headline: "Education should be a world we build together.",
    paragraph: "NEXORA brings learning resources, community contribution, and emerging technology into one open platform. The foundation is being built in public, with a global community.",
    tracks: [
      ["Explore knowledge", "Discover structured learning paths built around real-world skills.", "✳"],
      ["Learn with AI", "Get support from AI learning companions as you study and practice.", "⌘"],
      ["Enter new worlds", "Experience immersive lessons through the open web and VR.", "◈"]
    ],
    footer: "Built in the open.",
    tagline: "Community-powered learning infrastructure."
  },
  tr: {
    badge: "AÇIK BİLGİ. ORTAK GELECEK.",
    nav: ["Vizyon", "Deneyim", "Açık kaynak"],
    join: "Projeye katıl",
    titleA: "Sınırların ötesinde",
    titleB: "öğren.",
    intro: "Yeni nesil dijital öğrenme alanı. Bilgiyi, akıllı araçları ve sürükleyici deneyimleri açık kaynak yaklaşımıyla bir araya getiriyoruz.",
    explore: "NEXORA'yı keşfet",
    contribute: "GitHub'da katkıda bulun",
    stats: [["Açık", "kaynak yaklaşımı"], ["Küresel", "ilk günden itibaren"], ["İnsan", "odağında"]],
    eyebrow: "ORTAK BİR VİZYON",
    headline: "Eğitim, birlikte inşa ettiğimiz bir dünya olmalı.",
    paragraph: "NEXORA; öğrenme kaynaklarını, topluluk katkılarını ve yeni teknolojileri tek bir açık platformda buluşturuyor. Altyapı, küresel bir toplulukla birlikte ve herkesin gözü önünde geliştiriliyor.",
    tracks: [
      ["Bilgiyi keşfet", "Gerçek dünyada karşılığı olan beceriler için yapılandırılmış öğrenme yolları.", "✳"],
      ["Yapay zekâ ile öğren", "Çalışırken ve pratik yaparken AI öğrenme asistanlarından destek al.", "⌘"],
      ["Yeni dünyalara adım at", "Web ve VR teknolojileriyle sürükleyici ders deneyimlerini keşfet.", "◈"]
    ],
    footer: "Açık geliştirme ile.",
    tagline: "Topluluk destekli öğrenme altyapısı."
  }
} as const;

export function LandingPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const other = locale === "en" ? "tr" : "en";
  return <main className="min-h-screen overflow-hidden">
    <div className="pointer-events-none absolute inset-0 grid-glow opacity-50" />
    <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-7">
      <a href={`/${locale}`} className="font-[Manrope] text-2xl font-extrabold tracking-[.22em]">NEXORA<span className="text-violet-400">.</span></a>
      <div className="hidden gap-8 text-sm text-slate-300 md:flex">
        <a href="#vision">{t.nav[0]}</a><a href="#experience">{t.nav[1]}</a><a href={`/${locale}/courses`}>{locale === "en" ? "Courses" : "Kurslar"}</a><a href="https://github.com/Btmcode/nexora">{t.nav[2]} ↗</a>
      </div>
      <div className="flex items-center gap-2">
        <a href={`/${other}`} aria-label={other === "en" ? "Switch to English" : "Türkçe'ye geç"} className="rounded-full border border-white/15 px-3 py-2 text-xs font-bold uppercase text-slate-300 hover:bg-white/10">{other}</a>
        <a href="/auth/sign-in" className="hidden rounded-full px-3 py-2 text-sm text-slate-300 hover:bg-white/10 sm:inline-flex">{locale === "en" ? "Sign in" : "Giriş yap"}</a>
        <a href="/auth/sign-up" className="rounded-full bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-400">{locale === "en" ? "Get started" : "Hemen başla"}</a>
      </div>
    </nav>
    <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-6 pb-28 pt-20 lg:grid-cols-[1.05fr_.95fr] lg:pt-28">
      <div>
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-violet-300/30 bg-violet-400/10 px-4 py-2 text-xs tracking-wide text-violet-200"><span className="h-2 w-2 rounded-full bg-emerald-300" />{t.badge}</div>
        <h1 className="font-[Manrope] text-6xl font-extrabold leading-[1.04] tracking-tight sm:text-7xl xl:text-8xl">{t.titleA} <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-200 bg-clip-text text-transparent">{t.titleB}</span></h1>
        <p className="mt-8 max-w-xl text-lg leading-8 text-slate-300">{t.intro}</p>
        <div className="mt-10 flex flex-wrap gap-4"><a href="#vision" className="rounded-full bg-violet-500 px-7 py-4 font-semibold shadow-lg shadow-violet-950/50 transition hover:bg-violet-400">{t.explore} <span className="ml-2">↗</span></a><a href="https://github.com/Btmcode/nexora" className="glass rounded-full px-7 py-4 font-semibold hover:bg-white/10">{t.contribute}</a></div>
        <div className="mt-14 flex flex-wrap gap-10 text-sm text-slate-400">{t.stats.map(([a,b])=><div key={a}><strong className="block text-2xl text-white">{a}</strong>{b}</div>)}</div>
      </div>
      <div className="relative mx-auto w-full max-w-xl">
        <div className="absolute -inset-10 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="glass relative aspect-square overflow-hidden rounded-[2.5rem] p-7 sm:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(120,104,246,.3),transparent_55%)]" />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-center justify-between text-xs tracking-[.2em] text-slate-400"><span>NEXORA / LEARNING OS</span><span>EST. 2026</span></div>
            <div className="relative mx-auto flex aspect-square w-[78%] items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-violet-200/20" /><div className="absolute inset-[12%] rounded-full border border-cyan-200/20" /><div className="absolute inset-[25%] rounded-full border border-fuchsia-200/20" />
              <div className="absolute h-40 w-40 rounded-full bg-gradient-to-br from-violet-400 via-indigo-500 to-cyan-300 opacity-90 blur-[1px] shadow-[0_0_90px_rgba(120,104,246,.6)]" /><div className="absolute h-32 w-32 rounded-full bg-[#151a36]" />
              <div className="relative font-[Manrope] text-3xl font-extrabold tracking-[.18em]">NX</div><span className="absolute right-2 top-1/4 h-3 w-3 rounded-full bg-cyan-200 shadow-[0_0_20px_#70e1d1]" /><span className="absolute bottom-8 left-3 h-2.5 w-2.5 rounded-full bg-fuchsia-300 shadow-[0_0_18px_#e879f9]" />
            </div>
            <div className="flex items-end justify-between"><div><p className="text-xs tracking-[.2em] text-violet-200">THE NEXT FRONTIER</p><p className="mt-2 text-xl font-semibold">Knowledge has no borders.</p></div><span className="text-3xl text-violet-200">✳</span></div>
          </div>
        </div>
      </div>
    </section>
    <section id="vision" className="relative z-10 border-t border-white/10 bg-white/[.02] px-6 py-24">
      <div className="mx-auto max-w-7xl"><p className="text-xs font-bold tracking-[.25em] text-violet-300">{t.eyebrow}</p><h2 className="mt-5 max-w-3xl font-[Manrope] text-4xl font-bold leading-tight sm:text-5xl">{t.headline}</h2><p className="mt-6 max-w-2xl leading-8 text-slate-400">{t.paragraph}</p>
      <div id="experience" className="mt-14 grid gap-4 md:grid-cols-3">{t.tracks.map(([title,desc,icon],i)=><article key={title} className="glass rounded-3xl p-8 transition hover:-translate-y-1 hover:border-violet-300/40"><div className="flex items-center justify-between"><span className="text-3xl text-violet-300">{icon}</span><span className="text-xs tracking-widest text-slate-500">0{i+1}</span></div><h3 className="mt-10 text-xl font-bold">{title}</h3><p className="mt-3 leading-7 text-slate-400">{desc}</p></article>)}</div></div>
    </section>
    <footer className="relative z-10 mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 text-sm text-slate-500 sm:flex-row"><span>© 2026 NEXORA — {t.footer}</span><span>{t.tagline}</span></footer>
  </main>;
}

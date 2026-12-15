const tracks = [
  { n: "01", title: "Explore knowledge", desc: "Discover structured learning paths built around real-world skills.", icon: "✳" },
  { n: "02", title: "Learn with AI", desc: "Get support from AI learning companions as you study and practice.", icon: "⌘" },
  { n: "03", title: "Enter new worlds", desc: "Experience immersive lessons through the open web and VR.", icon: "◈" }
];
export default function Home() {
  return <main className="min-h-screen overflow-hidden">
    <div className="absolute inset-0 grid-glow opacity-50 pointer-events-none"/>
    <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-7">
      <a href="/" className="font-[Manrope] text-2xl font-extrabold tracking-[.22em]">NEXORA<span className="text-violet-400">.</span></a>
      <div className="hidden gap-8 text-sm text-slate-300 md:flex"><a href="#vision">Vision</a><a href="#experience">Experience</a><a href="https://github.com/Btmcode/nexora">Open source ↗</a></div>
      <a href="https://github.com/Btmcode/nexora" className="rounded-full border border-white/20 px-5 py-2.5 text-sm hover:bg-white/10">Join the project ↗</a>
    </nav>
    <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-6 pb-28 pt-20 lg:grid-cols-[1.05fr_.95fr] lg:pt-28">
      <div>
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-violet-300/30 bg-violet-400/10 px-4 py-2 text-xs tracking-wide text-violet-200"><span className="h-2 w-2 rounded-full bg-emerald-300"/> OPEN KNOWLEDGE. SHARED FUTURE.</div>
        <h1 className="font-[Manrope] text-6xl font-extrabold leading-[1.04] tracking-tight sm:text-7xl xl:text-8xl">Learn beyond <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-200 bg-clip-text text-transparent">boundaries.</span></h1>
        <p className="mt-8 max-w-xl text-lg leading-8 text-slate-300">A new kind of digital learning space. Connect knowledge, intelligent tools, and immersive experiences — built openly, together.</p>
        <div className="mt-10 flex flex-wrap gap-4"><a href="#vision" className="rounded-full bg-violet-500 px-7 py-4 font-semibold shadow-lg shadow-violet-950/50 transition hover:bg-violet-400">Explore NEXORA <span className="ml-2">↗</span></a><a href="https://github.com/Btmcode/nexora" className="glass rounded-full px-7 py-4 font-semibold hover:bg-white/10">Contribute on GitHub</a></div>
        <div className="mt-14 flex gap-10 text-sm text-slate-400"><div><strong className="block text-2xl text-white">Open</strong>by design</div><div><strong className="block text-2xl text-white">Global</strong>from day one</div><div><strong className="block text-2xl text-white">Human</strong>at the center</div></div>
      </div>
      <div className="relative mx-auto w-full max-w-xl">
        <div className="absolute -inset-10 rounded-full bg-violet-600/20 blur-3xl"/>
        <div className="glass relative aspect-square overflow-hidden rounded-[2.5rem] p-7 sm:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(120,104,246,.3),transparent_55%)]"/>
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-center justify-between text-xs tracking-[.2em] text-slate-400"><span>NEXORA / LEARNING OS</span><span>EST. 2026</span></div>
            <div className="relative mx-auto flex aspect-square w-[78%] items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-violet-200/20"/>
              <div className="absolute inset-[12%] rounded-full border border-cyan-200/20"/>
              <div className="absolute inset-[25%] rounded-full border border-fuchsia-200/20"/>
              <div className="absolute h-40 w-40 rounded-full bg-gradient-to-br from-violet-400 via-indigo-500 to-cyan-300 opacity-90 blur-[1px] shadow-[0_0_90px_rgba(120,104,246,.6)]"/>
              <div className="absolute h-32 w-32 rounded-full bg-[#151a36]"/>
              <div className="relative font-[Manrope] text-3xl font-extrabold tracking-[.18em]">NX</div>
              <span className="absolute right-2 top-1/4 h-3 w-3 rounded-full bg-cyan-200 shadow-[0_0_20px_#70e1d1]"/>
              <span className="absolute bottom-8 left-3 h-2.5 w-2.5 rounded-full bg-fuchsia-300 shadow-[0_0_18px_#e879f9]"/>
            </div>
            <div className="flex items-end justify-between"><div><p className="text-xs tracking-[.2em] text-violet-200">THE NEXT FRONTIER</p><p className="mt-2 text-xl font-semibold">Knowledge has no borders.</p></div><span className="text-3xl text-violet-200">✳</span></div>
          </div>
        </div>
      </div>
    </section>
    <section id="vision" className="relative z-10 border-t border-white/10 bg-white/[.02] px-6 py-24">
      <div className="mx-auto max-w-7xl"><p className="text-xs font-bold tracking-[.25em] text-violet-300">A SHARED VISION</p><h2 className="mt-5 max-w-3xl font-[Manrope] text-4xl font-bold leading-tight sm:text-5xl">Education should be a world we build together.</h2><p className="mt-6 max-w-2xl leading-8 text-slate-400">NEXORA brings learning resources, community contribution, and emerging technology into one open platform. The foundation is being built in public, with a global community.</p>
      <div id="experience" className="mt-14 grid gap-4 md:grid-cols-3">{tracks.map(t=><article key={t.n} className="glass rounded-3xl p-8 transition hover:-translate-y-1 hover:border-violet-300/40"><div className="flex items-center justify-between"><span className="text-3xl text-violet-300">{t.icon}</span><span className="text-xs tracking-widest text-slate-500">{t.n}</span></div><h3 className="mt-10 text-xl font-bold">{t.title}</h3><p className="mt-3 leading-7 text-slate-400">{t.desc}</p></article>)}</div></div>
    </section>
    <footer className="relative z-10 mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 text-sm text-slate-500 sm:flex-row"><span>© 2026 NEXORA — Built in the open.</span><span>Community-powered learning infrastructure.</span></footer>
  </main>;
}

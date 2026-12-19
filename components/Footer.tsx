"use client"
import ScrollReveal from "@/components/animations/ScrollReveal"

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <footer className="w-full bg-dark-band-bg text-dark-band-text border-t border-dark-band-border pt-8 pb-24 lg:pb-8 overflow-x-clip">
      <ScrollReveal variant="up" amount={0.2}>
        <div className="max-w-7xl 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row justify-between items-center gap-5">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
            <span className="font-display text-lg font-bold uppercase tracking-[0.04em] text-dark-band-text">
              AHMAD RIZKI
            </span>
            <span className="hidden sm:inline text-dark-band-border">·</span>
            <span className="text-xs text-dark-band-muted">
              &copy; {currentYear} · Palembang, Indonesia
            </span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-dark-band-muted">
            <button type="button" onClick={() => scrollTo("about")} className="cursor-pointer hover:text-dark-band-text transition-colors">
              About
            </button>
            <button type="button" onClick={() => scrollTo("experience")} className="cursor-pointer hover:text-dark-band-text transition-colors">
              Experience
            </button>
            <button type="button" onClick={() => scrollTo("techstack")} className="cursor-pointer hover:text-dark-band-text transition-colors">
              Skills
            </button>
            <button type="button" onClick={() => scrollTo("projects")} className="cursor-pointer hover:text-dark-band-text transition-colors">
              Projects
            </button>
            <button type="button" onClick={() => scrollTo("github")} className="cursor-pointer hover:text-dark-band-text transition-colors">
              GitHub
            </button>
            <button type="button" onClick={() => scrollTo("playground")} className="cursor-pointer hover:text-dark-band-text transition-colors">
              Playground
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
              className="cursor-pointer px-3.5 py-1.5 rounded-lg bg-dark-band-surface border border-dark-band-border hover:border-accent hover:text-accent font-mono text-[11px] uppercase tracking-[0.12em] text-dark-band-text font-semibold transition-colors"
            >
              Top &uarr;
            </button>
          </nav>
        </div>
      </ScrollReveal>
    </footer>
  )
}

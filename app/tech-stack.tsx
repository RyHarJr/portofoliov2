import TechStackGrid from "@/components/TechStackGrid"
import ScrollReveal from "@/components/animations/ScrollReveal"
import { DEFAULT_SITE_CONTENT, type SkillsContent } from "@/lib/site-content"

export default function TechStack({
  content = DEFAULT_SITE_CONTENT.skills,
}: {
  content?: SkillsContent
}) {
  const totalTools = content.categories.reduce((sum, cat) => sum + cat.technologies.length, 0)

  return (
    <section
      id="techstack"
      className="w-full py-16 sm:py-24 md:py-28 bg-background border-t border-border-subtle overflow-x-clip"
    >
      <div className="max-w-7xl 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top Architectural Metadata Rail */}
        <ScrollReveal variant="up" amount={0.1}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-7 mb-10 sm:mb-12 border-b border-border-subtle">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent font-medium">
                {content.eyebrow}
              </span>
              <span className="hidden sm:inline text-border-strong" aria-hidden="true">
                |
              </span>
              <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.18em] text-text-secondary">
                {content.subtitle}
              </span>
            </div>

            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-secondary tabular-nums">
              {totalTools} Technologies · 0{content.categories.length} Domains
            </span>
          </div>
        </ScrollReveal>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
          <ScrollReveal variant="mask">
            <h2 className="font-display text-5xl sm:text-6xl xl:text-[4.25rem] font-bold uppercase tracking-[-0.02em] leading-[0.92] text-text-primary">
              {content.headingLead} <span className="text-accent">{content.headingAccent}</span>
            </h2>
          </ScrollReveal>
          <ScrollReveal variant="right" delay={0.08}>
            <p className="text-sm text-text-secondary max-w-md leading-[1.75]">
              {content.intro}
            </p>
          </ScrollReveal>
        </div>

        <TechStackGrid categories={content.categories} />
      </div>
    </section>
  )
}

import ScrollReveal from "@/components/animations/ScrollReveal"
import { AboutCapabilityDeck, AboutMetricsStrip } from "@/components/AboutInteractive"
import { DEFAULT_SITE_CONTENT, type AboutContent } from "@/lib/site-content"

export default function About({
  content = DEFAULT_SITE_CONTENT.about,
}: {
  content?: AboutContent
}) {
  return (
    <section
      id="about"
      className="relative w-full bg-dark-band-bg text-dark-band-text py-16 sm:py-24 md:py-28 overflow-x-clip"
    >
      {/* Subtle architectural dark studio depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 w-[520px] h-[520px] rounded-full bg-accent/[0.05] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #f4f4f1 1px, transparent 1px), linear-gradient(to bottom, #f4f4f1 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 100%)",
        }}
      />

      <div className="relative z-10 max-w-7xl 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top Architectural Metadata Rail */}
        <ScrollReveal variant="up" amount={0.1}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-7 mb-10 sm:mb-12 border-b border-dark-band-border">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent font-medium">
                {content.eyebrow}
              </span>
              <span className="hidden sm:inline text-dark-band-border" aria-hidden="true">
                |
              </span>
              <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.18em] text-dark-band-muted">
                {content.locationTag}
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-band-surface border border-dark-band-border">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dark-band-text/90">
                {content.statusBadge}
              </span>
            </div>
          </div>
        </ScrollReveal>

        {/* Main Balanced 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left: Commanding Display Statement + Bio + Animated Metric Strip */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-10">
            <div>
              <ScrollReveal variant="mask">
                <h2 className="font-display text-[2.15rem] sm:text-5xl lg:text-[3.35rem] xl:text-[3.75rem] font-bold uppercase tracking-[-0.015em] leading-[0.98] text-dark-band-text">
                  {content.headlineLead}{" "}
                  <span className="text-accent">{content.headlineAccent}</span>{" "}
                  {content.headlineEnd}
                </h2>
              </ScrollReveal>

              <ScrollReveal variant="up" delay={0.08}>
                <p className="mt-6 text-sm sm:text-base leading-[1.8] text-dark-band-muted max-w-2xl">
                  {content.bio}{" "}
                  {content.bioHighlight && (
                    <span className="text-dark-band-text font-medium">
                      {content.bioHighlight}
                    </span>
                  )}{" "}
                  {content.bioAfter}
                </p>
              </ScrollReveal>

              {content.principles.length > 0 && (
                <ScrollReveal variant="up" delay={0.14}>
                  <div className="mt-6 flex flex-wrap items-center gap-2">
                    {content.principles.map((principle) => (
                      <span
                        key={principle}
                        className="font-mono text-[10.5px] uppercase tracking-[0.12em] px-3 py-1.5 rounded-full bg-dark-band-surface border border-dark-band-border text-dark-band-muted"
                      >
                        {principle}
                      </span>
                    ))}
                  </div>
                </ScrollReveal>
              )}
            </div>

            {/* Bottom-aligned Animated 3-Metric Strip */}
            <ScrollReveal variant="up" delay={0.12}>
              <AboutMetricsStrip metrics={content.metrics} />
            </ScrollReveal>
          </div>

          {/* Right: Interactive Core Focus Deck & Direct Contact */}
          <div className="lg:col-span-5">
            <ScrollReveal variant="right" delay={0.08} className="h-full">
              <AboutCapabilityDeck
                capabilities={content.capabilities}
                email={content.email}
                phone={content.phone}
                phoneHref={content.phoneHref}
              />
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  )
}

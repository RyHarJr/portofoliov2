import ScrollReveal from "@/components/animations/ScrollReveal"
import GitHubActivityClient from "@/components/GitHubActivityClient"
import { fetchGitHubContributions, fetchGitHubProfile } from "@/lib/github"
import { DEFAULT_SITE_CONTENT, type GitHubContent } from "@/lib/site-content"

export default async function GitHubSection({
  content = DEFAULT_SITE_CONTENT.github,
}: {
  content?: GitHubContent
}) {
  const [profile, initialCalendar] = await Promise.all([
    fetchGitHubProfile(content.username),
    fetchGitHubContributions("last", content.username),
  ])

  return (
    <section
      id="github"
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
                {content.subtitle} · @{profile.username}
              </span>
            </div>

            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-secondary">
              Live Synced · GitHub
            </span>
          </div>
        </ScrollReveal>

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10">
          <ScrollReveal variant="mask">
            <h2 className="font-display text-5xl sm:text-6xl xl:text-[4.25rem] font-bold uppercase tracking-[-0.02em] leading-[0.92] text-text-primary">
              {content.headingLead} <span className="text-accent">{content.headingAccent}</span>
            </h2>
          </ScrollReveal>

          <ScrollReveal variant="right" delay={0.08}>
            <a
              href={profile.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-text-secondary hover:text-accent transition-colors pb-1 border-b border-border-strong hover:border-accent"
            >
              <span>github.com/{profile.username}</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </a>
          </ScrollReveal>
        </div>

        <ScrollReveal variant="up" delay={0.06}>
          <GitHubActivityClient profile={profile} initialCalendar={initialCalendar} />
        </ScrollReveal>
      </div>
    </section>
  )
}

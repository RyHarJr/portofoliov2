"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import type {
  ContributionCalendar,
  ContributionDay,
  GitHubProfileData,
} from "@/lib/github"

interface GitHubActivityClientProps {
  profile: GitHubProfileData
  initialCalendar: ContributionCalendar
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-thirdary dark:bg-[#1a1f27]",
  1: "bg-[#99f6e4] dark:bg-[#0d3b37]",
  2: "bg-[#2dd4bf] dark:bg-[#0f6b63]",
  3: "bg-[#0f766e] dark:bg-[#14b8a6]",
  4: "bg-[#115e59] dark:bg-[#5eead4]",
}

const LANG_SWATCHES = [
  "bg-accent",
  "bg-text-primary/80",
  "bg-teal-400 dark:bg-teal-300",
  "bg-text-secondary/70",
  "bg-text-secondary/40",
] as const

const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""] as const

export default function GitHubActivityClient({
  profile,
  initialCalendar,
}: GitHubActivityClientProps) {
  const shouldReduceMotion = useReducedMotion()
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const cacheRef = useRef<Map<string, ContributionCalendar>>(
    new Map([[initialCalendar.year, initialCalendar]]),
  )

  const [selectedYear, setSelectedYear] = useState<string>(initialCalendar.year)
  const [calendar, setCalendar] = useState<ContributionCalendar>(initialCalendar)
  const [isLoadingYear, setIsLoadingYear] = useState(false)
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null)

  // On narrow screens, auto-scroll heatmap to the latest months on the right
  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el) return
    if (el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth
    }
  }, [calendar.year, calendar.weeks.length])

  const handleSelectYear = async (year: string) => {
    if (year === selectedYear) return
    setSelectedYear(year)
    setHoveredDay(null)

    const cached = cacheRef.current.get(year)
    if (cached) {
      setCalendar(cached)
      return
    }

    setIsLoadingYear(true)
    try {
      const res = await fetch(`/api/github?year=${encodeURIComponent(year)}`)
      if (res.ok) {
        const data: { success?: boolean; contributions?: ContributionCalendar } =
          await res.json()
        if (data.success && data.contributions) {
          cacheRef.current.set(year, data.contributions)
          setCalendar(data.contributions)
        }
      }
    } catch (err) {
      console.error("Failed to switch GitHub contribution year:", err)
    } finally {
      setIsLoadingYear(false)
    }
  }

  const weekCount = calendar.weeks.length

  return (
    <div className="space-y-8">
      {/* 4-Column Flush Architectural Telemetry Strip (perfect 1px hairlines on 2x2 mobile & 4x1 desktop) */}
      <div className="border-t border-b border-border-strong bg-border-subtle grid grid-cols-2 lg:grid-cols-4 gap-px">
        <div className="bg-foreground/95 p-4 sm:p-6">
          <span className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-text-secondary block">
            {selectedYear === "last" ? "Last 12 Months" : `Year ${selectedYear}`}
          </span>
          <span className="font-display text-3xl sm:text-4xl font-bold text-text-primary leading-none tracking-tight mt-2 block tabular-nums">
            {calendar.total.toLocaleString("en-US")}
          </span>
          <span className="font-mono text-[10px] sm:text-[10.5px] text-accent mt-1.5 block">
            Contributions
          </span>
        </div>

        <div className="bg-foreground/95 p-4 sm:p-6">
          <span className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-text-secondary block">
            Longest Streak
          </span>
          <span className="font-display text-3xl sm:text-4xl font-bold text-text-primary leading-none tracking-tight mt-2 block tabular-nums">
            {calendar.longestStreak}d
          </span>
          <span className="font-mono text-[10px] sm:text-[10.5px] text-text-secondary mt-1.5 block tabular-nums">
            {calendar.activeDays} active days
          </span>
        </div>

        <div className="bg-foreground/95 p-4 sm:p-6">
          <span className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-text-secondary block">
            Public Repos
          </span>
          <span className="font-display text-3xl sm:text-4xl font-bold text-text-primary leading-none tracking-tight mt-2 block tabular-nums">
            {profile.publicRepos}
          </span>
          <span className="font-mono text-[10px] sm:text-[10.5px] text-text-secondary mt-1.5 block tabular-nums">
            Since {profile.createdYear}
          </span>
        </div>

        <div className="bg-foreground/95 p-4 sm:p-6">
          <span className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-text-secondary block">
            Community
          </span>
          <span className="font-display text-3xl sm:text-4xl font-bold text-text-primary leading-none tracking-tight mt-2 block tabular-nums">
            {profile.followers}
          </span>
          <span className="font-mono text-[10px] sm:text-[10.5px] text-text-secondary mt-1.5 block tabular-nums">
            Followers · {profile.totalStars} ★
          </span>
        </div>
      </div>

      {/* Main Editorial Contribution Heatmap Console */}
      <div className="rounded-xl bg-foreground border border-border-strong/60 overflow-hidden shadow-[0_14px_40px_-24px_rgba(17,19,21,0.14)]">
        {/* Console Header + Year Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-border-subtle bg-background/60">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse shrink-0" aria-hidden="true" />
            <p className="text-sm font-semibold text-text-primary tabular-nums">
              {calendar.headline}
            </p>
            {calendar.bestDay && calendar.bestDay.count > 0 && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded bg-accent-soft text-accent tabular-nums">
                Peak: {calendar.bestDay.count}/day
              </span>
            )}
          </div>

          {/* Interactive Year Tabs */}
          <div
            role="tablist"
            aria-label="Filter GitHub contributions by year"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar"
          >
            {profile.availableYears.map((yr) => {
              const isActive = selectedYear === yr
              const label = yr === "last" ? "Last Year" : yr
              return (
                <button
                  key={yr}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectYear(yr)}
                  className={`relative isolate cursor-pointer shrink-0 min-h-[38px] sm:min-h-[34px] px-3.5 py-1.5 rounded-lg font-mono text-[11px] font-medium transition-colors ${
                    isActive
                      ? "text-background"
                      : "text-text-secondary hover:text-text-primary hover:bg-thirdary/70"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="github-year-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 34 }
                      }
                      className="absolute inset-0 bg-text-primary rounded-lg z-0"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Contribution Matrix (auto-scrolled to recent months on narrow screens) */}
        <div
          ref={scrollContainerRef}
          className="px-4 sm:px-6 py-5 sm:py-6 overflow-x-auto custom-scrollbar"
        >
          {weekCount > 0 ? (
            <div
              className={`inline-block min-w-full transition-opacity duration-200 ${
                isLoadingYear ? "opacity-45" : "opacity-100"
              }`}
            >
              {/* Month Axis Row */}
              <div className="flex items-center mb-2 pl-9">
                <div
                  className="grid flex-1 gap-[3px]"
                  style={{
                    gridTemplateColumns: `repeat(${weekCount}, minmax(11px, 1fr))`,
                  }}
                >
                  {Array.from({ length: weekCount }).map((_, wIdx) => {
                    const marker = calendar.months.find((m) => m.weekIndex === wIdx)
                    return (
                      <span
                        key={wIdx}
                        className="font-mono text-[10px] text-text-secondary leading-none whitespace-nowrap overflow-visible"
                      >
                        {marker?.label ?? ""}
                      </span>
                    )
                  })}
                </div>
              </div>

              {/* Weekday Labels + 53-Week Heatmap Columns */}
              <div className="flex items-stretch gap-2">
                <div className="grid grid-rows-7 gap-[3px] w-7 shrink-0 py-[1px]">
                  {DAY_LABELS.map((label, idx) => (
                    <span
                      key={idx}
                      className="font-mono text-[9.5px] text-text-secondary leading-none flex items-center"
                    >
                      {label}
                    </span>
                  ))}
                </div>

                <div
                  className="grid flex-1 gap-[3px]"
                  style={{
                    gridTemplateColumns: `repeat(${weekCount}, minmax(11px, 1fr))`,
                  }}
                  onMouseLeave={() => setHoveredDay(null)}
                >
                  {calendar.weeks.map((week, wIdx) => (
                    <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                      {week.map((day, dIdx) => {
                        if (!day.date) {
                          return (
                            <span
                              key={`pad-${wIdx}-${dIdx}`}
                              className="aspect-square w-full min-w-[11px] rounded-[2.5px] opacity-0 pointer-events-none"
                              aria-hidden="true"
                            />
                          )
                        }

                        const isSelected = hoveredDay?.date === day.date
                        return (
                          <button
                            key={day.date}
                            type="button"
                            onMouseEnter={() => setHoveredDay(day)}
                            onFocus={() => setHoveredDay(day)}
                            onClick={() => setHoveredDay(day)}
                            aria-label={day.tooltip}
                            title={day.tooltip}
                            className={`aspect-square w-full min-w-[11px] rounded-[2.5px] cursor-pointer transition-transform duration-150 ${
                              LEVEL_CLASSES[day.level]
                            } ${
                              isSelected
                                ? "ring-2 ring-text-primary scale-125 relative z-10"
                                : "hover:scale-125 hover:z-10"
                            }`}
                          />
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center font-mono text-xs text-text-secondary">
              {isLoadingYear
                ? "Memuat data kontribusi GitHub..."
                : "Data kontribusi GitHub sedang tidak tersedia."}
            </div>
          )}
        </div>

        {/* Footer Telemetry Readout + Intensity Legend */}
        <div className="px-4 sm:px-6 py-3 border-t border-border-subtle bg-background/60 flex flex-wrap items-center justify-between gap-2.5">
          <span className="font-mono text-[11px] text-text-secondary">
            {isLoadingYear ? (
              "Fetching GitHub activity..."
            ) : hoveredDay ? (
              <span className="text-text-primary font-medium">{hoveredDay.tooltip}</span>
            ) : (
              <>
                <span className="sm:hidden">Geser grafik · ketuk kotak untuk detail.</span>
                <span className="hidden sm:inline">Arahkan kursor atau klik kotak untuk melihat detail kontribusi harian.</span>
              </>
            )}
          </span>

          <div className="flex items-center gap-1.5 font-mono text-[10px] text-text-secondary">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                className={`w-3 h-3 rounded-[2.5px] inline-block ${LEVEL_CLASSES[lvl]}`}
                aria-hidden="true"
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>

      {/* Bottom Split: Language Share + Public Repository Index */}
      <div className="space-y-5">
        {/* Segmented Language Distribution Bar */}
        {profile.topLanguages.length > 0 && (
          <div className="rounded-xl bg-foreground border border-border-subtle p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-text-secondary">
                Repository Language Distribution
              </span>
              <span className="font-mono text-[10.5px] text-text-secondary">
                @{profile.username}
              </span>
            </div>

            <div className="h-2 w-full rounded-full overflow-hidden flex gap-0.5 bg-thirdary mb-3.5">
              {profile.topLanguages.map((lang, idx) => (
                <div
                  key={lang.name}
                  style={{ width: `${Math.max(lang.percentage, 4)}%` }}
                  className={`h-full ${LANG_SWATCHES[idx % LANG_SWATCHES.length]}`}
                  title={`${lang.name}: ${lang.percentage}%`}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {profile.topLanguages.map((lang, idx) => (
                <div key={lang.name} className="inline-flex items-center gap-2 font-mono text-[11px]">
                  <span
                    className={`w-2 h-2 rounded-full ${LANG_SWATCHES[idx % LANG_SWATCHES.length]}`}
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-text-primary">{lang.name}</span>
                  <span className="text-text-secondary tabular-nums">{lang.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Featured Public Repositories (Hairline 2x2 Ledger) */}
        {profile.featuredRepos.length > 0 && (
          <div className="rounded-xl border border-border-strong/60 overflow-hidden bg-border-subtle grid grid-cols-1 md:grid-cols-2 gap-px">
            {profile.featuredRepos.map((repo, idx) => (
              <a
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative bg-foreground hover:bg-background p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors duration-200"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-[2.5px] bg-accent scale-y-0 group-hover:scale-y-100 origin-top transition-transform duration-200"
                />

                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-[10px] text-accent font-semibold tabular-nums">
                        0{idx + 1}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight text-text-primary group-hover:text-accent transition-colors truncate">
                        {repo.name}
                      </h3>
                    </div>
                    <span
                      aria-hidden="true"
                      className="text-sm text-text-secondary group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                    >
                      ↗
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13.5px] text-text-secondary leading-relaxed line-clamp-2">
                    {repo.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-border-subtle font-mono text-[10.5px] text-text-secondary">
                  <div className="flex items-center gap-3.5">
                    <span className="inline-flex items-center gap-1.5 text-text-primary font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
                      {repo.language}
                    </span>
                    <span className="tabular-nums">★ {repo.stars}</span>
                    {repo.forks > 0 && <span className="tabular-nums">⑂ {repo.forks}</span>}
                  </div>
                  {repo.updatedAt && (
                    <span className="tabular-nums opacity-75">{repo.updatedAt}</span>
                  )}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


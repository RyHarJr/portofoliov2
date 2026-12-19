"use client"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from "motion/react"
import ScrollReveal from "@/components/animations/ScrollReveal"
import {
  DEFAULT_SITE_CONTENT,
  type ExperienceContent,
  type ExperiencePhoto,
} from "@/lib/site-content"

interface LightboxState {
  company: string
  role: string
  photos: ExperiencePhoto[]
  index: number
}

const EASE = [0.22, 1, 0.36, 1] as const

export default function Experience({
  content = DEFAULT_SITE_CONTENT.experience,
}: {
  content?: ExperienceContent
}) {
  const experiences = content.items
  const listRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 0.7", "end 0.7"],
  })
  const progressScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  })

  // Keyboard navigation & scroll lock when Lightbox is open
  useEffect(() => {
    if (!lightbox) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(null)
      } else if (e.key === "ArrowRight") {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.photos.length } : null,
        )
      } else if (e.key === "ArrowLeft") {
        setLightbox((prev) =>
          prev
            ? { ...prev, index: (prev.index - 1 + prev.photos.length) % prev.photos.length }
            : null,
        )
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [lightbox])

  const jumpToRole = (id: number) => {
    const el = document.getElementById(`exp-${id}`)
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth", block: "center" })
    }
  }

  return (
    <section id="experience" className="w-full py-16 sm:py-24 md:py-28 bg-background overflow-x-clip">
      <div className="max-w-7xl 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top Architectural Metadata Rail */}
        <ScrollReveal variant="up" amount={0.1}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-7 mb-10 sm:mb-14 border-b border-border-subtle">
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
              {String(experiences.length).padStart(2, "0")} Roles Logged
            </span>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Sticky Monograph Header & Quick-Jump Rail */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <ScrollReveal variant="mask">
              <h2 className="font-display text-5xl sm:text-6xl xl:text-[4.25rem] font-bold uppercase tracking-[-0.02em] leading-[0.92] text-text-primary mb-5">
                {content.headingLine1}
                <span className="block text-accent">{content.headingAccent}</span>
              </h2>
            </ScrollReveal>
            <ScrollReveal variant="left" delay={0.06}>
              <p className="text-sm text-text-secondary leading-[1.75] mb-6 lg:mb-9 max-w-sm">
                {content.intro}
              </p>
            </ScrollReveal>

            {/* Mobile & Tablet Horizontal Quick-Jump Rail */}
            <div className="lg:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
              {experiences.map((exp, idx) => (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => jumpToRole(exp.id)}
                  className="cursor-pointer shrink-0 min-h-[40px] px-3 py-1.5 rounded-lg bg-foreground border border-border-subtle hover:border-accent text-xs font-medium text-text-primary inline-flex items-center gap-2 transition-colors"
                >
                  <span className="font-mono text-[10px] text-accent tabular-nums">
                    0{idx + 1}
                  </span>
                  <span className="whitespace-nowrap">{exp.company}</span>
                </button>
              ))}
            </div>

            {/* Compact sticky numbered index on desktop */}
            <ScrollReveal variant="left" delay={0.1}>
              <div className="hidden lg:block relative pl-5">
                <div aria-hidden="true" className="absolute left-0 top-1 bottom-1 w-[2px] bg-border-subtle" />
                <motion.div
                  aria-hidden="true"
                  style={{ scaleY: shouldReduceMotion ? 1 : progressScaleY }}
                  className="absolute left-0 top-1 bottom-1 w-[2px] bg-accent origin-top"
                />
                <ul className="divide-y divide-border-subtle/70">
                  {experiences.map((exp, idx) => (
                    <li key={exp.id}>
                      <button
                        type="button"
                        onClick={() => jumpToRole(exp.id)}
                        className="cursor-pointer group flex items-center justify-between w-full py-2.5 text-left text-xs text-text-secondary hover:text-text-primary transition-colors"
                      >
                        <span className="flex items-center gap-2.5 min-w-0 pr-3">
                          <span className="font-mono text-[10px] text-text-secondary/60 group-hover:text-accent transition-colors tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="font-medium truncate">{exp.company}</span>
                        </span>
                        <span className="font-mono text-[10px] opacity-65 shrink-0 tabular-nums">
                          {exp.date.split("—")[0].trim()}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>

          {/* Right: Editorial Hairline Career Ledger (replaces repetitive floating cards) */}
          <div
            ref={listRef}
            className="lg:col-span-8 border-t border-border-strong divide-y divide-border-subtle"
          >
            {experiences.map((exp) => {
              const isActive = exp.date.toLowerCase().includes("present")
              const photos = exp.photos ?? []
              const visiblePhotos = photos.slice(0, 3)
              const extraCount = photos.length - visiblePhotos.length

              return (
                <motion.article
                  id={`exp-${exp.id}`}
                  key={exp.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.06 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.5,
                    ease: EASE,
                  }}
                  className="group relative py-8 sm:py-10 transition-colors"
                >
                  <div>
                    {/* Company & Date Hairline Meta */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.04em] text-text-primary">
                        {exp.company}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-text-secondary tabular-nums">
                        {isActive && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-accent inline-block animate-pulse"
                            aria-hidden="true"
                          />
                        )}
                        <span>{exp.date}</span>
                      </span>
                    </div>

                    {/* Role Display Title */}
                    <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.01em] leading-[1.08] text-text-primary group-hover:text-accent transition-colors mb-3">
                      {exp.role}
                    </h3>

                    {/* Concise Description */}
                    <p className="text-sm sm:text-[15px] text-text-secondary leading-[1.75] mb-6 max-w-3xl">
                      {exp.description}
                    </p>

                      {/* Editorial Contact-Sheet Photo Strip */}
                      {photos.length > 0 && (
                        <div
                          className={`grid gap-2.5 mb-5 ${
                            visiblePhotos.length === 1
                              ? "grid-cols-1"
                              : visiblePhotos.length === 2
                                ? "grid-cols-2"
                                : "grid-cols-2 sm:grid-cols-3"
                          }`}
                        >
                          {visiblePhotos.map((photo, photoIdx) => {
                            const isLastOverflow = photoIdx === 2 && extraCount > 0
                            const isThirdPhotoMobileWide = visiblePhotos.length === 3 && photoIdx === 2
                            return (
                              <button
                                key={photo.src}
                                type="button"
                                onClick={() =>
                                  setLightbox({
                                    company: exp.company,
                                    role: exp.role,
                                    photos,
                                    index: photoIdx,
                                  })
                                }
                                aria-label={`View photo: ${photo.alt}`}
                                className={`group/photo cursor-pointer relative overflow-hidden rounded-lg border border-border-subtle bg-thirdary text-left block ${
                                  visiblePhotos.length === 1
                                    ? "aspect-[16/9]"
                                    : isThirdPhotoMobileWide
                                      ? "col-span-2 sm:col-span-1 aspect-[16/9] sm:aspect-[16/10]"
                                      : "aspect-[16/10]"
                                }`}
                              >
                                <Image
                                  src={photo.src}
                                  alt={photo.alt}
                                  fill
                                  unoptimized={
                                    photo.src.startsWith("/api/uploads/") ||
                                    photo.src.startsWith("/images/uploads/")
                                  }
                                  sizes={
                                    visiblePhotos.length === 1
                                      ? "(max-width: 1024px) 90vw, 640px"
                                      : "(max-width: 640px) 45vw, 240px"
                                  }
                                  className="object-cover transition-transform duration-500 ease-out group-hover/photo:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/0 opacity-0 group-hover/photo:opacity-100 transition-opacity duration-300" />
                                <span className="absolute bottom-2 left-2.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white opacity-0 group-hover/photo:opacity-100 transition-opacity duration-300">
                                  FIG 0{photoIdx + 1} ↗
                                </span>

                                {isLastOverflow && (
                                  <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
                                    <span className="font-mono text-sm font-bold text-white">
                                      +{extraCount} more
                                    </span>
                                  </div>
                                )}
                              </button>
                            )
                          })}
                        </div>
                      )}

                      {/* Crisp Architectural Skill Strip + Gallery Link */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-text-secondary">
                          {exp.skills.map((skill, sIdx) => (
                            <span key={skill} className="inline-flex items-center gap-2">
                              {sIdx > 0 && (
                                <span className="text-border-strong" aria-hidden="true">
                                  /
                                </span>
                              )}
                              <span className="text-text-primary/85 font-medium">{skill}</span>
                            </span>
                          ))}
                        </div>

                        {photos.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setLightbox({
                                company: exp.company,
                                role: exp.role,
                                photos,
                                index: 0,
                              })
                            }
                            className="cursor-pointer font-mono text-[10.5px] uppercase tracking-[0.14em] text-text-secondary hover:text-accent transition-colors"
                          >
                            Gallery ({photos.length}) ↗
                          </button>
                        )}
                      </div>
                  </div>
                </motion.article>
              )
            })}
          </div>
        </div>
      </div>

      {/* Interactive Photo Lightbox Modal */}
      <AnimatePresence>
        {lightbox && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${lightbox.company} photo gallery`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setLightbox(null)}
            />

            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.24, ease: EASE }}
              className="relative z-10 w-full max-w-4xl rounded-xl bg-[#111315] text-[#f4f4f1] border border-white/12 overflow-hidden shadow-2xl"
            >
              {/* Lightbox Header */}
              <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{lightbox.company}</p>
                  <p className="font-mono text-[11px] text-white/60 truncate">{lightbox.role}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs text-white/65 tabular-nums">
                    {lightbox.index + 1} / {lightbox.photos.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Close photo viewer"
                    onClick={() => setLightbox(null)}
                    className="cursor-pointer w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                  >
                    <svg className="w-4 h-4" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Active Photo */}
              <div className="relative aspect-[16/10] w-full bg-black">
                <Image
                  src={lightbox.photos[lightbox.index].src}
                  alt={lightbox.photos[lightbox.index].alt}
                  fill
                  unoptimized={
                    lightbox.photos[lightbox.index].src.startsWith("/api/uploads/") ||
                    lightbox.photos[lightbox.index].src.startsWith("/images/uploads/")
                  }
                  sizes="(max-width: 1024px) 95vw, 880px"
                  className="object-contain"
                />

                {lightbox.photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() =>
                        setLightbox((prev) =>
                          prev
                            ? {
                                ...prev,
                                index: (prev.index - 1 + prev.photos.length) % prev.photos.length,
                              }
                            : null,
                        )
                      }
                      className="cursor-pointer absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/65 hover:bg-accent text-white flex items-center justify-center transition-colors"
                    >
                      &larr;
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() =>
                        setLightbox((prev) =>
                          prev ? { ...prev, index: (prev.index + 1) % prev.photos.length } : null,
                        )
                      }
                      className="cursor-pointer absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/65 hover:bg-accent text-white flex items-center justify-center transition-colors"
                    >
                      &rarr;
                    </button>
                  </>
                )}
              </div>

              {/* Caption Footer */}
              {lightbox.photos[lightbox.index].caption && (
                <div className="px-5 py-3.5 border-t border-white/10">
                  <p className="text-xs sm:text-sm text-white/80">
                    {lightbox.photos[lightbox.index].caption}
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}

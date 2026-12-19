"use client"
import Image from "next/image"
import { useState, useEffect, useMemo } from "react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import ScrollReveal from "@/components/animations/ScrollReveal"
import ProjectLivePreview from "@/components/ProjectLivePreview"
import {
  DEFAULT_SITE_CONTENT,
  type ProjectItem,
  type ProjectPhoto,
  type ProjectsContent,
} from "@/lib/site-content"

const EASE = [0.22, 1, 0.36, 1] as const

type ModalViewMode = "live" | "gallery"

function getProjectPhotos(project: ProjectItem): ProjectPhoto[] {
  const extras = (project.gallery ?? []).filter((p) => Boolean(p.src?.trim()))
  const hasCoverInExtras = extras.some((p) => p.src === project.imagePath)
  const coverItem: ProjectPhoto = {
    src: project.imagePath,
    alt: project.title,
    caption: `${project.title} — Cover Overview`,
  }
  return hasCoverInExtras ? extras : [coverItem, ...extras]
}

export default function Project({
  content = DEFAULT_SITE_CONTENT.projects,
}: {
  content?: ProjectsContent
}) {
  const projectList = content.items
  const [isOpen, setIsOpen] = useState<number | null>(null)
  const [modalMode, setModalMode] = useState<ModalViewMode>("live")
  const [photoIndex, setPhotoIndex] = useState(0)
  const shouldReduceMotion = useReducedMotion()

  const activeProject = projectList.find((p) => p.index === isOpen)
  const activePhotos = useMemo(
    () => (activeProject ? getProjectPhotos(activeProject) : []),
    [activeProject],
  )

  const openProjectModal = (project: ProjectItem, preferredMode?: ModalViewMode) => {
    const canLive = Boolean(project.useLivePreview && project.liveDemoUrl)
    setModalMode(preferredMode ?? (canLive ? "live" : "gallery"))
    setPhotoIndex(0)
    setIsOpen(project.index)
  }

  useEffect(() => {
    if (isOpen === null) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(null)
      } else if (modalMode === "gallery" && activePhotos.length > 1) {
        if (e.key === "ArrowRight") {
          setPhotoIndex((prev) => (prev + 1) % activePhotos.length)
        } else if (e.key === "ArrowLeft") {
          setPhotoIndex((prev) => (prev - 1 + activePhotos.length) % activePhotos.length)
        }
      }
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [isOpen, modalMode, activePhotos.length])

  const featured = projectList[0]
  const others = projectList.slice(1)

  if (!featured) return null

  const featuredExtraCount = (featured.gallery ?? []).filter((p) => Boolean(p.src?.trim())).length

  return (
    <section
      id="projects"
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
              {String(projectList.length).padStart(2, "0")} Case Studies
            </span>
          </div>
        </ScrollReveal>

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10 sm:mb-12">
          <ScrollReveal variant="mask">
            <h2 className="font-display text-5xl sm:text-6xl xl:text-[4.25rem] font-bold uppercase tracking-[-0.02em] leading-[0.92] text-text-primary">
              {content.headingLead} <span className="text-accent">{content.headingAccent}</span>
            </h2>
          </ScrollReveal>

          <ScrollReveal variant="right" delay={0.08}>
            <a
              href={content.githubArchiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-text-secondary hover:text-accent transition-colors pb-1 border-b border-border-strong hover:border-accent"
            >
              <span>Explore GitHub Archive</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </a>
          </ScrollReveal>
        </div>

        {/* Flagship Editorial Spread (16:9 Live Preview or Uncropped Cover) */}
        <motion.article
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.06 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.54, ease: EASE }}
          className="group rounded-xl bg-foreground border border-border-strong/60 hover:border-accent/50 overflow-hidden transition-colors duration-300 mb-12 sm:mb-14"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <button
              type="button"
              onClick={() => openProjectModal(featured)}
              aria-label={`View details for ${featured.title}`}
              className="lg:col-span-7 cursor-pointer relative w-full overflow-hidden bg-thirdary dark:bg-[#111315] text-left block lg:border-r border-b lg:border-b-0 border-border-subtle"
            >
              <ProjectLivePreview
                title={featured.title}
                imagePath={featured.imagePath}
                liveDemoUrl={featured.liveDemoUrl}
                useLivePreview={featured.useLivePreview}
                sizes="(max-width: 1024px) 94vw, 760px"
              />
              <div className="pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-foreground/90 dark:bg-[#111315]/85 backdrop-blur-md border border-border-subtle dark:border-white/10 font-mono text-[10px] uppercase tracking-[0.16em] text-text-primary dark:text-[#f4f4f1] shadow-xs">
                Flagship
              </div>
            </button>

            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-border-subtle">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent font-medium">
                    {featured.category}
                  </span>
                  <span className="font-mono text-[11px] text-text-secondary tabular-nums">
                    {featured.createdAt.slice(0, 4)}
                  </span>
                </div>

                <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.01em] leading-none text-text-primary group-hover:text-accent transition-colors mb-3.5">
                  {featured.title}
                </h3>

                <p className="text-sm text-text-secondary leading-[1.75] mb-6">
                  {featured.shortDescription}
                </p>

                <ul className="space-y-2 mb-6 border-l-2 border-accent/40 pl-3.5">
                  {featured.features.slice(0, 3).map((feat) => (
                    <li key={feat} className="text-xs sm:text-[13px] font-medium text-text-primary">
                      {feat}
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-text-secondary mb-7">
                  {featured.tech.slice(0, 5).map((t, tIdx) => (
                    <span key={t} className="inline-flex items-center gap-2">
                      {tIdx > 0 && (
                        <span className="text-border-strong" aria-hidden="true">
                          /
                        </span>
                      )}
                      <span className="text-text-primary/85 font-medium">{t}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-5 border-t border-border-subtle">
                <button
                  type="button"
                  onClick={() => openProjectModal(featured)}
                  className="cursor-pointer flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                >
                  <span>Inspect Case Study</span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
                {featuredExtraCount > 0 && (
                  <button
                    type="button"
                    onClick={() => openProjectModal(featured, "gallery")}
                    className="cursor-pointer min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-border-subtle hover:border-accent hover:text-accent px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-text-secondary transition-colors"
                  >
                    <span>Docs ({featuredExtraCount + 1})</span>
                  </button>
                )}
                <a
                  href={featured.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-border-strong hover:border-text-primary px-4 py-2.5 text-xs font-semibold text-text-primary transition-colors"
                >
                  <span>Live Site</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </motion.article>

        {/* Remaining Projects: Editorial Horizontal Monograph Index (16:9 Live Preview or Uncropped Cover) */}
        <div className="border-t border-b border-border-strong divide-y divide-border-subtle">
          {others.map((project, idx) => {
            const extraCount = (project.gallery ?? []).filter((p) => Boolean(p.src?.trim())).length
            return (
              <motion.article
                key={project.index}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.06 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.48,
                  delay: shouldReduceMotion ? 0 : idx * 0.05,
                  ease: EASE,
                }}
                className="group py-7 sm:py-9 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 lg:gap-8 items-center transition-colors"
              >
                {/* Framed 16:9 Live Preview / Cover */}
                <div className="md:col-span-5 lg:col-span-5">
                  <button
                    type="button"
                    onClick={() => openProjectModal(project)}
                    aria-label={`View details for ${project.title}`}
                    className="cursor-pointer relative w-full overflow-hidden rounded-lg bg-thirdary dark:bg-[#111315] border border-border-subtle text-left block"
                  >
                    <ProjectLivePreview
                      title={project.title}
                      imagePath={project.imagePath}
                      liveDemoUrl={project.liveDemoUrl}
                      useLivePreview={project.useLivePreview}
                      sizes="(max-width: 768px) 94vw, (max-width: 1024px) 42vw, 520px"
                    />
                  </button>
                </div>

                {/* Title, Full Description & Tech Stack */}
                <div className="md:col-span-7 lg:col-span-5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent font-medium">
                      {project.category}
                    </span>
                    <span className="font-mono text-[11px] text-text-secondary tabular-nums">
                      {project.createdAt.slice(0, 4)}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.01em] leading-tight text-text-primary group-hover:text-accent transition-colors mb-2.5">
                    {project.title}
                  </h3>
                  <p className="text-sm text-text-secondary leading-[1.7] mb-4">
                    {project.shortDescription}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-text-secondary">
                    {project.tech.map((t, tIdx) => (
                      <span key={t} className="inline-flex items-center gap-2">
                        {tIdx > 0 && (
                          <span className="text-border-strong" aria-hidden="true">
                            /
                          </span>
                        )}
                        <span className="text-text-primary/85 font-medium">{t}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right-Aligned Crisp Actions */}
                <div className="md:col-span-12 lg:col-span-2 flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-2.5 pt-1 md:pt-0">
                  <button
                    type="button"
                    onClick={() => openProjectModal(project)}
                    className="cursor-pointer min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors flex-1 sm:flex-none lg:w-full"
                  >
                    <span>Case Study</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>

                  <div className="flex items-center lg:flex-col lg:items-end gap-3 lg:gap-1">
                    {extraCount > 0 && (
                      <button
                        type="button"
                        onClick={() => openProjectModal(project, "gallery")}
                        className="cursor-pointer min-h-[36px] inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-accent hover:underline underline-offset-4"
                      >
                        <span>+{extraCount} Docs</span>
                      </button>
                    )}

                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] inline-flex items-center justify-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-text-secondary hover:text-accent transition-colors"
                    >
                      <span>Live Site</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>

      {/* Case Study Modal with Interactive Live Preview & Multi-Photo Documentation Gallery */}
      <AnimatePresence>
        {isOpen !== null && activeProject && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsOpen(null)}
            />

            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.24, ease: EASE }}
              className="relative z-10 w-full max-w-3xl max-h-[92dvh] rounded-xl bg-foreground border border-border-subtle overflow-hidden flex flex-col shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-border-subtle">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent block">
                    {activeProject.category} · {activeProject.createdAt}
                  </span>
                  <h4
                    id="project-modal-title"
                    className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-text-primary leading-tight truncate"
                  >
                    {activeProject.title}
                  </h4>
                </div>
                <button
                  type="button"
                  aria-label="Close project details"
                  onClick={() => setIsOpen(null)}
                  className="cursor-pointer shrink-0 w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-thirdary hover:bg-text-primary hover:text-background flex items-center justify-center text-text-primary transition-colors"
                >
                  <svg className="w-4 h-4" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Scrollable Modal Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 custom-scrollbar">
                {/* Media Mode Switcher (Live Interactive Preview vs Documentation Gallery) */}
                {activeProject.useLivePreview && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-background border border-border-subtle">
                      <button
                        type="button"
                        onClick={() => setModalMode("live")}
                        className={`cursor-pointer px-3 py-1.5 rounded-md font-mono text-[11px] uppercase tracking-[0.12em] font-semibold transition-colors ${
                          modalMode === "live"
                            ? "bg-text-primary text-background"
                            : "text-text-secondary hover:text-text-primary"
                        }`}
                      >
                        Live Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalMode("gallery")}
                        className={`cursor-pointer px-3 py-1.5 rounded-md font-mono text-[11px] uppercase tracking-[0.12em] font-semibold transition-colors ${
                          modalMode === "gallery"
                            ? "bg-text-primary text-background"
                            : "text-text-secondary hover:text-text-primary"
                        }`}
                      >
                        Documentation ({activePhotos.length})
                      </button>
                    </div>

                    {modalMode === "live" && (
                      <span className="font-mono text-[10px] text-text-secondary">
                        Interactive preview · bisa di-scroll &amp; diklik
                      </span>
                    )}
                  </div>
                )}

                {/* Active Media Stage */}
                {modalMode === "live" && activeProject.useLivePreview ? (
                  <div className="rounded-lg overflow-hidden border border-border-subtle bg-thirdary dark:bg-[#111315]">
                    {/* Minimal Theme-Adaptive Browser Chrome Bar */}
                    <div className="px-3.5 py-2 bg-background dark:bg-[#16191e] border-b border-border-subtle flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-text-secondary/25" />
                        <span className="w-2.5 h-2.5 rounded-full bg-text-secondary/25" />
                        <span className="w-2.5 h-2.5 rounded-full bg-text-secondary/25" />
                      </div>
                      <span className="font-mono text-[10.5px] text-text-secondary truncate">
                        {activeProject.liveDemoUrl}
                      </span>
                      <a
                        href={activeProject.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[10px] uppercase tracking-wider text-accent hover:underline shrink-0"
                      >
                        Open ↗
                      </a>
                    </div>

                    <ProjectLivePreview
                      title={activeProject.title}
                      imagePath={activeProject.imagePath}
                      liveDemoUrl={activeProject.liveDemoUrl}
                      useLivePreview={true}
                      interactive={true}
                      showLiveBadge={false}
                      sizes="(max-width: 768px) 92vw, 720px"
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Active 16:9 Photo */}
                    <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-border-subtle bg-[#111315]">
                      {activePhotos[photoIndex] && (
                        <Image
                          src={activePhotos[photoIndex].src}
                          alt={activePhotos[photoIndex].alt}
                          fill
                          unoptimized={
                            activePhotos[photoIndex].src.startsWith("/api/uploads/") ||
                            activePhotos[photoIndex].src.startsWith("/images/uploads/")
                          }
                          sizes="(max-width: 768px) 92vw, 720px"
                          className="object-contain"
                        />
                      )}

                      {activePhotos.length > 1 && (
                        <>
                          <button
                            type="button"
                            aria-label="Foto sebelumnya"
                            onClick={() =>
                              setPhotoIndex(
                                (prev) => (prev - 1 + activePhotos.length) % activePhotos.length,
                              )
                            }
                            className="cursor-pointer absolute left-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-accent text-white flex items-center justify-center transition-colors"
                          >
                            &larr;
                          </button>
                          <button
                            type="button"
                            aria-label="Foto berikutnya"
                            onClick={() =>
                              setPhotoIndex((prev) => (prev + 1) % activePhotos.length)
                            }
                            className="cursor-pointer absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-accent text-white flex items-center justify-center transition-colors"
                          >
                            &rarr;
                          </button>
                          <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded bg-black/75 font-mono text-[10px] text-white tabular-nums">
                            {photoIndex + 1} / {activePhotos.length}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Active Caption */}
                    {activePhotos[photoIndex]?.caption && (
                      <p className="font-mono text-[11px] text-text-secondary">
                        {activePhotos[photoIndex].caption}
                      </p>
                    )}

                    {/* Thumbnail Strip when > 1 photo */}
                    {activePhotos.length > 1 && (
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                        {activePhotos.map((photo, idx) => {
                          const isCurrent = idx === photoIndex
                          return (
                            <button
                              key={`${photo.src}-${idx}`}
                              type="button"
                              onClick={() => setPhotoIndex(idx)}
                              aria-label={`Lihat dokumentasi ${idx + 1}: ${photo.alt}`}
                              className={`cursor-pointer relative shrink-0 w-24 sm:w-28 aspect-video rounded-md overflow-hidden border transition-all ${
                                isCurrent
                                  ? "border-accent ring-2 ring-accent/40 opacity-100"
                                  : "border-border-subtle opacity-60 hover:opacity-100"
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
                                sizes="120px"
                                className="object-cover"
                              />
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}

                <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                  {activeProject.shortDescription}
                </p>

                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-secondary block mb-2.5">
                    Tech Stack
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeProject.tech.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-xs font-medium px-2.5 py-1 rounded bg-background border border-border-subtle text-text-primary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-secondary block mb-2.5">
                    Key Features
                  </span>
                  <ul className="space-y-2 border-l-2 border-accent/40 pl-3.5">
                    {activeProject.features.map((feature) => (
                      <li key={feature} className="text-sm font-medium text-text-primary">
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-5 sm:px-6 py-4 border-t border-border-subtle flex flex-col sm:flex-row gap-3 bg-background/60">
                <a
                  href={activeProject.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[44px] rounded-lg bg-accent hover:bg-accent-hover text-white flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  <span>Visit Live Site</span>
                  <span aria-hidden="true">↗</span>
                </a>
                {activeProject.isPrivateRepo ? (
                  <button
                    type="button"
                    disabled
                    className="flex-1 min-h-[44px] rounded-lg border border-border-subtle text-text-secondary opacity-60 cursor-not-allowed flex items-center justify-center text-xs font-semibold uppercase tracking-wider"
                  >
                    Private Repository
                  </button>
                ) : (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[44px] rounded-lg border border-border-strong text-text-primary hover:bg-text-primary hover:text-background flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider transition-colors"
                  >
                    <span>Source Code</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}

"use client"
import { useRef, useState } from "react"
import { motion, useMotionValue, useSpring, useScroll, useTransform, useReducedMotion } from "motion/react"
import HeroBrushPortrait from "@/components/HeroBrushPortrait"
import { DEFAULT_SITE_CONTENT, type HeroContent } from "@/lib/site-content"

const EASE = [0.22, 1, 0.36, 1] as const

export default function Hero({ content = DEFAULT_SITE_CONTENT.hero }: { content?: HeroContent }) {
  const heroRef = useRef<HTMLElement>(null)
  const [showFullArt, setShowFullArt] = useState(false)
  const [cursorVisible, setCursorVisible] = useState(false)
  const [isHoveringAction, setIsHoveringAction] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  // Continuous scroll-linked editorial parallax when scrolling from Hero into About
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    restDelta: 0.001,
  })
  const sideY = useTransform(smoothProgress, [0, 1], [0, -44])
  const sideOpacity = useTransform(smoothProgress, [0, 0.85], [1, 0.18])
  const portraitY = useTransform(smoothProgress, [0, 1], [0, 30])
  const portraitScale = useTransform(smoothProgress, [0, 1], [1, 0.95])
  const portraitOpacity = useTransform(smoothProgress, [0, 0.95], [1, 0.4])

  // Free-roaming golden brush ring across the entire Hero section
  const rawX = useMotionValue(-200)
  const rawY = useMotionValue(-200)
  const cursorX = useSpring(rawX, { stiffness: 360, damping: 28, mass: 0.45 })
  const cursorY = useSpring(rawY, { stiffness: 360, damping: 28, mass: 0.45 })

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (shouldReduceMotion || e.pointerType === "touch" || !heroRef.current) return
    const rect = heroRef.current.getBoundingClientRect()
    rawX.set(e.clientX - rect.left)
    rawY.set(e.clientY - rect.top)
    if (!cursorVisible) setCursorVisible(true)

    const target = e.target as HTMLElement | null
    const interactive = Boolean(target?.closest("a, button"))
    setIsHoveringAction((prev) => (prev === interactive ? prev : interactive))
  }

  const handleHeroPointerLeave = () => {
    setCursorVisible(false)
    setIsHoveringAction(false)
  }

  const scrollToProjects = () => {
    const el = document.getElementById("projects")
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth", block: "start" })
    }
  }

  return (
    <section
      id="home"
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative w-full lg:min-h-[min(100svh,820px)] pt-20 pb-0 sm:pt-24 lg:pt-20 flex items-stretch bg-background overflow-hidden"
    >
      {/* Free-roaming golden cursor ring across the entire Hero section */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ x: cursorX, y: cursorY }}
          animate={{
            opacity: cursorVisible ? 1 : 0,
            scale: isHoveringAction ? 0.52 : 1,
          }}
          transition={{ duration: 0.2, ease: EASE }}
          className="hidden md:block pointer-events-none absolute top-0 left-0 -ml-[64px] -mt-[64px] w-[128px] h-[128px] rounded-full border-[1.5px] border-amber-500/70 z-30"
        />
      )}
      {/* Subtle radial studio lighting behind portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 bottom-0 -translate-x-1/2 w-[720px] h-[720px] rounded-full bg-accent/[0.05] blur-[100px]"
      />

      <div className="relative z-10 w-full max-w-7xl 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 flex">
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-6 lg:gap-4 items-center">
          {/* Left Column: Vertically Centered Oswald Display Title + Metadata + CTAs */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: sideY, opacity: sideOpacity }}
            className="md:col-span-7 lg:col-span-3 lg:self-center"
          >
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: EASE }}
              className="flex flex-col justify-between gap-6 sm:gap-8 lg:gap-12 pt-3 pb-2 md:py-6 lg:py-10"
            >
              <div>
                <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.18em] text-accent font-medium mb-2.5 sm:mb-3">
                  {content.roleLabel}
                </p>

                <h1 className="font-display text-[3.4rem] sm:text-7xl lg:text-[5rem] xl:text-[6rem] 2xl:text-[6.75rem] font-bold uppercase tracking-[-0.02em] leading-[0.88] text-text-primary">
                  <span className="block">{content.firstName}</span>
                  <span className="block">{content.lastName}</span>
                </h1>

                <p className="mt-4 sm:mt-5 text-sm xl:text-[15px] text-text-secondary leading-relaxed max-w-sm lg:max-w-xs">
                  {content.tagline}
                </p>

                <ul className="mt-5 sm:mt-6 space-y-2 sm:space-y-2.5 font-mono text-[11px] xl:text-xs uppercase tracking-[0.1em] text-text-secondary">
                <li className="flex items-center gap-2.5">
                  <svg className="w-3.5 h-3.5 text-text-primary shrink-0" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{content.location}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <svg className="w-3.5 h-3.5 text-text-primary shrink-0" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 14l9-5-9-5-9 5 9 5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 14l6.16-3.422A12.083 12.083 0 0118 17.5c-1.8 1.2-3.8 1.8-6 1.8s-4.2-.6-6-1.8a12.083 12.083 0 01-.16-6.922L12 14z" />
                  </svg>
                  <span>{content.education}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <svg className="w-3.5 h-3.5 text-text-primary shrink-0" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                  <span>{content.stackSummary}</span>
                </li>
              </ul>
            </div>

            {/* Bottom-left crisp actions (44px+ touch targets on mobile) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={content.cvUrl}
                download
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-5 rounded-full bg-text-primary text-background hover:bg-accent hover:text-white text-xs font-semibold transition-colors"
              >
                <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
                </svg>
                <span>Download CV</span>
              </a>

              <button
                type="button"
                onClick={() => setShowFullArt((prev) => !prev)}
                className="cursor-pointer inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-5 rounded-full bg-foreground border border-border-subtle hover:border-text-primary text-xs font-semibold text-text-primary transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <span className="w-2 h-2 rounded-full bg-accent inline-block" aria-hidden="true" />
                <span>{showFullArt ? "Mono Ink" : "Color Art"}</span>
              </button>
            </div>
            </motion.div>
          </motion.div>

          {/* Center Column: Commanding Large Frameless PNG Cutout flush with bottom edge */}
          <motion.div
            style={
              shouldReduceMotion
                ? undefined
                : { y: portraitY, scale: portraitScale, opacity: portraitOpacity }
            }
            className="md:col-span-12 lg:col-span-6 order-last lg:order-none self-end pt-2 md:pt-0 lg:pt-6 will-change-transform"
          >
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: 0.08, ease: EASE }}
            >
              <HeroBrushPortrait
                baseSrc={content.baseImage}
                artSrc={content.artImage}
                alt={`${content.firstName} ${content.lastName}`}
                showFullArt={showFullArt}
                onToggleFullArt={() => setShowFullArt((prev) => !prev)}
                heroSectionRef={heroRef}
              />
            </motion.div>
          </motion.div>

          {/* Right Column: Balanced 2-col partner on Tablet (md), right rail on Desktop (lg) */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: sideY, opacity: sideOpacity }}
            className="md:col-span-5 lg:col-span-3 md:self-center"
          >
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.65, delay: 0.14, ease: EASE }}
              className="flex flex-col justify-between gap-6 md:gap-10 lg:gap-14 py-4 md:py-6 lg:py-10 border-t md:border-t-0 border-border-subtle pt-5 md:pt-6 lg:pt-10"
            >
            {/* Top-right current role & sparkline */}
            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-4 md:text-right">
              <div className="min-w-0">
                <span className="font-mono text-[10px] xl:text-[11px] uppercase tracking-[0.16em] text-text-secondary block mb-1">
                  Currently
                </span>
                <p className="text-sm xl:text-[15px] font-semibold text-text-primary">{content.currentTitle}</p>
                <p className="text-xs xl:text-[13px] text-text-secondary">{content.currentSubtitle}</p>
              </div>

              <div className="w-28 sm:w-44 md:w-44 lg:mt-4 shrink-0">
                <svg viewBox="0 0 180 42" className="w-full h-11 overflow-visible" aria-hidden="true" fill="none">
                  <line x1="0" y1="38" x2="180" y2="38" stroke="currentColor" className="text-border-subtle" strokeWidth="1" />
                  <motion.path
                    d="M 4 33 C 28 31, 38 20, 60 23 C 82 26, 98 13, 122 16 C 144 19, 156 8, 176 5"
                    stroke="currentColor"
                    className="text-accent"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.1, delay: 0.25, ease: EASE }}
                  />
                  <circle cx="176" cy="5" r="3" className="fill-accent" />
                </svg>
              </div>
            </div>

            {/* Bottom-right key numbers + quick jump */}
            <div className="flex flex-row md:flex-col items-end justify-between md:items-end gap-4">
              <div className="flex items-baseline gap-6 sm:gap-7 md:text-right">
                <div>
                  <span className="font-display text-3xl xl:text-4xl font-bold text-text-primary leading-none block">{content.yearsExp}</span>
                  <span className="font-mono text-[10px] xl:text-[11px] uppercase tracking-[0.12em] text-text-secondary">Yrs Exp</span>
                </div>
                <div>
                  <span className="font-display text-3xl xl:text-4xl font-bold text-text-primary leading-none block">{content.liveAppsCount}</span>
                  <span className="font-mono text-[10px] xl:text-[11px] uppercase tracking-[0.12em] text-text-secondary">Live Apps</span>
                </div>
              </div>

              <button
                type="button"
                onClick={scrollToProjects}
                className="cursor-pointer inline-flex items-center gap-1.5 min-h-[40px] text-xs xl:text-[13px] font-semibold text-text-primary hover:text-accent transition-colors"
              >
                <span>View Projects</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

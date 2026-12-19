"use client"
import { useState, useEffect } from "react"
import { flushSync } from "react-dom"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>
    finished: Promise<void>
  }
}

const NAV_ITEMS = [
  { name: "About", link: "about" },
  { name: "Experience", link: "experience" },
  { name: "Skills", link: "techstack" },
  { name: "Projects", link: "projects" },
  { name: "GitHub", link: "github" },
  { name: "Playground", link: "playground" },
] as const

export default function Header() {
  const shouldReduceMotion = useReducedMotion()
  const [isOpen, setIsOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("home")
  const [isScrolled, setIsScrolled] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const [mounted, setMounted] = useState(false)

  const handleScroll = (id: string) => {
    const section = document.getElementById(id)
    if (section) {
      section.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        block: "start",
      })
    }
  }

  // Default to crisp light gallery canvas unless user explicitly selected dark mode
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme")
    const shouldBeDark = savedTheme === "dark"

    document.documentElement.classList.toggle("dark", shouldBeDark)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsDark(shouldBeDark)
    setMounted(true)
  }, [])

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const newTheme = !isDark

    const applyTheme = () => {
      flushSync(() => {
        setIsDark(newTheme)
      })
      localStorage.setItem("theme", newTheme ? "dark" : "light")
      document.documentElement.classList.toggle("dark", newTheme)
    }

    const doc = document as DocumentWithViewTransition

    // Native View Transitions API: circular radial reveal expanding from toggle button
    if (!shouldReduceMotion && typeof doc.startViewTransition === "function") {
      const rect = e.currentTarget.getBoundingClientRect()
      const x = rect.left + rect.width / 2
      const y = rect.top + rect.height / 2
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      )

      const transition = doc.startViewTransition(applyTheme)
      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 620,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            },
          )
        })
        .catch(() => {
          // Fallback already applied by startViewTransition callback
        })
      return
    }

    // Smooth CSS fallback for browsers without View Transitions API
    if (!shouldReduceMotion) {
      document.documentElement.classList.add("theme-transitioning")
      applyTheme()
      setTimeout(() => {
        document.documentElement.classList.remove("theme-transitioning")
      }, 420)
      return
    }

    applyTheme()
  }

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const ids = ["home", ...NAV_ITEMS.map((i) => i.link), "contacts"]
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] },
    )

    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isOpen])

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/88 backdrop-blur-md border-b border-border-subtle"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 h-[64px] sm:h-[72px] flex items-center justify-between gap-4 lg:gap-6">
        {/* Left Wordmark */}
        <button
          type="button"
          onClick={() => handleScroll("home")}
          className="cursor-pointer font-display text-lg sm:text-[1.45rem] font-bold uppercase tracking-[0.04em] text-text-primary hover:opacity-75 transition-opacity shrink-0"
        >
          AHMAD RIZKI
        </button>

        {/* Center Minimal Links (fluid gap on tablet -> generous on desktop) */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-4 lg:gap-7 xl:gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.link
            return (
              <button
                key={item.link}
                type="button"
                onClick={() => handleScroll(item.link)}
                aria-current={isActive ? "true" : undefined}
                className={`relative cursor-pointer py-1.5 text-xs lg:text-[13.5px] whitespace-nowrap transition-colors duration-200 ${
                  isActive
                    ? "text-text-primary font-semibold"
                    : "text-text-secondary hover:text-text-primary font-medium"
                }`}
              >
                {item.name}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-dot"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 32 }
                    }
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent"
                  />
                )}
              </button>
            )
          })}
        </nav>

        {/* Right Actions: Interactive Theme Toggle + Solid Dark Pill CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <motion.button
            type="button"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
            onClick={toggleTheme}
            aria-label={mounted && isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={mounted && isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="cursor-pointer w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-border-subtle bg-foreground/80 hover:border-accent/60 flex items-center justify-center text-text-primary transition-colors overflow-hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mounted && isDark ? (
                <motion.svg
                  key="sun-icon"
                  initial={shouldReduceMotion ? { opacity: 1 } : { rotate: -70, scale: 0.5, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { rotate: 70, scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="w-4 h-4 text-amber-400"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5V3m0 18v-2M7.05 7.05 5.636 5.636m12.728 12.728L16.95 16.95M5 12H3m18 0h-2M7.05 16.95l-1.414 1.414M18.364 5.636 16.95 7.05M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
                </motion.svg>
              ) : (
                <motion.svg
                  key="moon-icon"
                  initial={shouldReduceMotion ? { opacity: 1 } : { rotate: 70, scale: 0.5, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { rotate: -70, scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="w-4 h-4 text-text-primary"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 21a9 9 0 0 1-.5-17.986V3c-.354.966-.5 1.911-.5 3a9 9 0 0 0 9 9c.239 0 .254.018.488 0A9.004 9.004 0 0 1 12 21Z" />
                </motion.svg>
              )}
            </AnimatePresence>
          </motion.button>

          <button
            type="button"
            onClick={() => handleScroll("contacts")}
            className="hidden sm:inline-flex cursor-pointer items-center justify-center rounded-full bg-text-primary text-background hover:bg-accent hover:text-white px-4 lg:px-5 py-2 text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap"
          >
            Contact Me
          </button>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="md:hidden cursor-pointer w-11 h-11 rounded-full flex items-center justify-center text-text-primary hover:bg-thirdary transition-colors"
          >
            <svg className="w-5 h-5" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isOpen ? (
                <path strokeLinecap="round" strokeWidth="2" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" strokeWidth="2" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Clean Mobile Dropdown with tap-outside backdrop */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsOpen(false)}
              className="md:hidden fixed inset-0 top-[64px] sm:top-[72px] bg-black/30 backdrop-blur-[2px] z-40"
              aria-hidden="true"
            />
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-50 md:hidden bg-background/98 backdrop-blur-lg border-b border-border-subtle px-4 sm:px-6 py-4 shadow-xl"
            >
              <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-border-subtle/70">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.link
                  return (
                    <button
                      key={item.link}
                      type="button"
                      onClick={() => {
                        handleScroll(item.link)
                        setIsOpen(false)
                      }}
                      className={`cursor-pointer min-h-[46px] px-2 flex items-center justify-between text-left text-sm transition-colors ${
                        isActive
                          ? "text-accent font-semibold"
                          : "text-text-secondary hover:text-text-primary font-medium"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-[10px] opacity-60 tabular-nums">
                          0{idx + 1}
                        </span>
                        <span>{item.name}</span>
                      </span>
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />}
                    </button>
                  )
                })}
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      handleScroll("contacts")
                      setIsOpen(false)
                    }}
                    className="cursor-pointer w-full min-h-[46px] rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white font-mono text-xs uppercase tracking-[0.14em] font-semibold transition-colors"
                  >
                    Contact Me
                  </button>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

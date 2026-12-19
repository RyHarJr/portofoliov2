"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const EASE = [0.22, 1, 0.36, 1] as const

export default function BackToTopButton() {
  const shouldReduceMotion = useReducedMotion()
  const [isNearBottom, setIsNearBottom] = useState(false)

  useEffect(() => {
    const checkPosition = () => {
      const scrollHeight = document.documentElement.scrollHeight
      const viewportBottom = window.scrollY + window.innerHeight
      const distanceFromBottom = scrollHeight - viewportBottom
      const canScroll = scrollHeight > window.innerHeight + 300
      setIsNearBottom(canScroll && distanceFromBottom <= 480)
    }

    checkPosition()
    window.addEventListener("scroll", checkPosition, { passive: true })
    window.addEventListener("resize", checkPosition, { passive: true })
    return () => {
      window.removeEventListener("scroll", checkPosition)
      window.removeEventListener("resize", checkPosition)
    }
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    })
  }

  return (
    <AnimatePresence>
      {isNearBottom && (
        <motion.button
          type="button"
          key="floating-back-to-top"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.9 }}
          whileHover={shouldReduceMotion ? undefined : { y: -2 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: EASE }}
          onClick={scrollToTop}
          aria-label="Kembali ke atas"
          title="Kembali ke atas"
          className="fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.5rem)] right-4 lg:bottom-[5.5rem] lg:right-7 z-40 cursor-pointer h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-foreground/95 backdrop-blur-xl border border-border-strong/80 hover:border-accent hover:bg-accent text-text-primary hover:text-white shadow-lg flex items-center justify-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg
            className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
          >
            <path d="M12 19V5" />
            <path d="M5 12l7-7 7 7" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  )
}


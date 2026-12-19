"use client"
import { useEffect, useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"

const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const
const REVEAL_EASE = [0.22, 1, 0.36, 1] as const

export default function PageLoader() {
  const shouldReduceMotion = useReducedMotion()
  const [isLoading, setIsLoading] = useState(true)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    if (shouldReduceMotion) {
      const quickTimer = setTimeout(() => {
        setProgress(100)
        setIsLoading(false)
        document.body.style.overflow = prevOverflow
      }, 220)
      return () => {
        clearTimeout(quickTimer)
        document.body.style.overflow = prevOverflow
      }
    }

    const duration = 1050
    const start = performance.now()
    let rafId = 0
    let doneTimer: ReturnType<typeof setTimeout> | undefined

    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration)
      // Smooth easeOutCubic progression so 0 -> 100 feels weighted & fluid
      const eased = 1 - Math.pow(1 - raw, 3)
      setProgress(Math.round(eased * 100))

      if (raw < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        doneTimer = setTimeout(() => {
          setIsLoading(false)
          document.body.style.overflow = prevOverflow
        }, 160)
      }
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      if (doneTimer) clearTimeout(doneTimer)
      document.body.style.overflow = prevOverflow
    }
  }, [shouldReduceMotion])

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="page-loader-curtain"
          initial={{ y: "0%", opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { y: "-100%" }}
          transition={{ duration: shouldReduceMotion ? 0.2 : 0.65, ease: CURTAIN_EASE }}
          aria-label="Loading portfolio"
          className="fixed inset-0 z-[100] bg-[#111315] text-[#f4f4f1] flex flex-col justify-between p-6 sm:p-10 select-none overflow-hidden"
        >
          {/* Top bar */}
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
            <span>AHMAD RIZKI</span>
            <span>PALEMBANG, ID</span>
          </div>

          {/* Center masked title + hairline progress */}
          <div className="my-auto flex flex-col items-center text-center">
            <div className="overflow-hidden">
              <motion.p
                initial={shouldReduceMotion ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: REVEAL_EASE }}
                className="font-display text-5xl sm:text-7xl md:text-8xl font-bold uppercase tracking-[-0.02em] leading-none"
              >
                AHMAD RIZKI<span className="text-[#14b8a6]">.</span>
              </motion.p>
            </div>

            <motion.p
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.45, delay: 0.15, ease: REVEAL_EASE }}
              className="mt-4 font-mono text-[11px] uppercase tracking-[0.26em] text-white/55"
            >
              Full-Stack Developer · Portfolio
            </motion.p>

            {/* Hairline Teal progress bar */}
            <div className="mt-8 w-48 sm:w-64 h-[2px] bg-white/12 overflow-hidden rounded-full">
              <motion.div
                className="h-full bg-[#14b8a6] origin-left"
                style={{ scaleX: progress / 100 }}
              />
            </div>
          </div>

          {/* Bottom live counter */}
          <div className="flex items-end justify-between border-t border-white/10 pt-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
              Initializing Experience
            </span>
            <span className="font-display text-4xl sm:text-5xl font-bold tabular-nums leading-none text-white">
              {String(progress).padStart(2, "0")}
              <span className="text-[#14b8a6] text-2xl sm:text-3xl ml-0.5">%</span>
            </span>
          </div>

          {/* Crisp Teal trailing edge as the curtain lifts */}
          <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#14b8a6]" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

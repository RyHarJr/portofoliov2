"use client"

import { useEffect, useRef, useState } from "react"
import { animate, AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"
import CopyableDetail from "@/components/CopyableDetail"
import {
  DEFAULT_SITE_CONTENT,
  type AboutCapability,
  type AboutMetric,
} from "@/lib/site-content"

const EASE = [0.22, 1, 0.36, 1] as const

function AnimatedNumber({
  target,
  decimals = 0,
  suffix = "",
}: {
  target: number
  decimals?: number
  suffix?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: false, amount: 0.3 })
  const shouldReduceMotion = useReducedMotion()
  const [display, setDisplay] = useState(() =>
    decimals > 0 ? target.toFixed(decimals) : String(target),
  )

  useEffect(() => {
    if (shouldReduceMotion || !isInView) return

    const controls = animate(0, target, {
      duration: 0.95,
      ease: EASE,
      onUpdate: (latest) => {
        setDisplay(decimals > 0 ? latest.toFixed(decimals) : String(Math.round(latest)))
      },
    })

    return () => controls.stop()
  }, [isInView, target, decimals, shouldReduceMotion])

  const finalText = shouldReduceMotion
    ? `${decimals > 0 ? target.toFixed(decimals) : target}${suffix}`
    : `${display}${suffix}`

  return (
    <span ref={ref} className="tabular-nums">
      {finalText}
    </span>
  )
}

export function AboutMetricsStrip({
  metrics = DEFAULT_SITE_CONTENT.about.metrics,
}: {
  metrics?: AboutMetric[]
}) {
  return (
    <div className="grid grid-cols-3 border-t border-dark-band-border pt-6 sm:pt-7 divide-x divide-dark-band-border">
      {metrics.map((metric, idx) => (
        <div
          key={metric.label}
          className={idx === 0 ? "pr-2.5 sm:pr-6" : "px-2.5 sm:px-6"}
        >
          <span className="font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-bold text-dark-band-text leading-none tracking-tight block">
            <AnimatedNumber
              target={metric.target}
              decimals={metric.decimals}
              suffix={metric.suffix}
            />
          </span>
          <span className="font-mono text-[9px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.14em] text-accent mt-2 block leading-tight">
            {metric.label}
          </span>
          <span className="text-[11px] text-dark-band-muted mt-0.5 hidden sm:block">
            {metric.sublabel}
          </span>
        </div>
      ))}
    </div>
  )
}

export function AboutCapabilityDeck({
  capabilities = DEFAULT_SITE_CONTENT.about.capabilities,
  email = DEFAULT_SITE_CONTENT.about.email,
  phone = DEFAULT_SITE_CONTENT.about.phone,
  phoneHref = DEFAULT_SITE_CONTENT.about.phoneHref,
}: {
  capabilities?: AboutCapability[]
  email?: string
  phone?: string
  phoneHref?: string
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const shouldReduceMotion = useReducedMotion()
  const safeActiveIndex = activeIndex < capabilities.length ? activeIndex : 0

  return (
    <div className="rounded-2xl bg-dark-band-surface border border-dark-band-border overflow-hidden flex flex-col justify-between h-full shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)]">
      {/* Top Card Header */}
      <div>
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-dark-band-border">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-dark-band-muted">
              Core Focus
            </span>
          </div>
          <span className="font-mono text-[10px] text-dark-band-muted tabular-nums">
            0{safeActiveIndex + 1} / 0{Math.max(1, capabilities.length)}
          </span>
        </div>

        {/* Interactive Capability List */}
        <div className="divide-y divide-dark-band-border">
          {capabilities.map((cap, idx) => {
            const isActive = idx === safeActiveIndex
            return (
              <div
                key={cap.code}
                className={`relative transition-colors duration-200 ${
                  isActive ? "bg-white/[0.03]" : "hover:bg-white/[0.015]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="about-focus-indicator"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 32 }
                    }
                    className="absolute left-0 top-0 bottom-0 w-[2.5px] bg-accent"
                    aria-hidden="true"
                  />
                )}

                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-expanded={isActive}
                  className="w-full text-left px-4 sm:px-6 py-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span
                        className={`font-mono text-xs font-semibold transition-colors ${
                          isActive ? "text-accent" : "text-dark-band-muted"
                        }`}
                      >
                        {cap.code}
                      </span>
                      <h3
                        className={`text-sm sm:text-[15px] font-semibold truncate transition-colors ${
                          isActive ? "text-dark-band-text" : "text-dark-band-text/80"
                        }`}
                      >
                        {cap.title}
                      </h3>
                    </div>

                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 shrink-0 transition-transform duration-300 ${
                        isActive
                          ? "rotate-180 text-accent"
                          : "rotate-0 text-dark-band-muted"
                      }`}
                    >
                      <path d="M4 6l4 4 4-4" />
                    </svg>
                  </div>

                  <p className="text-xs text-dark-band-muted mt-1.5 pl-7 leading-relaxed">
                    {cap.summary}
                  </p>
                </button>

                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.div
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 sm:px-6 pb-4 pl-11 sm:pl-[3.25rem] space-y-2.5">
                        <p className="text-[11.5px] text-dark-band-text/80 leading-relaxed">
                          {cap.deliverable}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {cap.stack.map((item) => (
                            <span
                              key={item}
                              className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-dark-band-bg border border-dark-band-border text-dark-band-text/85"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>

      {/* Direct Contact Footer Bar */}
      <div className="bg-black/25 border-t border-dark-band-border px-4 sm:px-6 py-2 divide-y divide-dark-band-border">
        <CopyableDetail
          label="Email"
          value={email}
          href={`mailto:${email}`}
          darkBand
        />
        <CopyableDetail
          label="Phone / WhatsApp"
          value={phone}
          href={phoneHref}
          darkBand
        />
      </div>
    </div>
  )
}


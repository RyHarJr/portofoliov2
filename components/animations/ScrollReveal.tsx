"use client"

import { useRef, type ReactNode } from "react"
import { motion, useInView, useReducedMotion, type TargetAndTransition } from "motion/react"

export type ScrollRevealVariant = "up" | "down" | "left" | "right" | "scale" | "mask"

interface ScrollRevealProps {
  children: ReactNode
  variant?: ScrollRevealVariant
  delay?: number
  duration?: number
  amount?: number | "some" | "all"
  once?: boolean
  className?: string
}

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const

function getHiddenState(variant: ScrollRevealVariant): TargetAndTransition {
  switch (variant) {
    case "down":
      return { opacity: 0, y: -22 }
    case "left":
      return { opacity: 0, x: -24 }
    case "right":
      return { opacity: 0, x: 24 }
    case "scale":
      return { opacity: 0, y: 20, scale: 0.965 }
    case "mask":
      return { opacity: 0, y: 36 }
    case "up":
    default:
      return { opacity: 0, y: 24, scale: 0.985 }
  }
}

function getVisibleState(variant: ScrollRevealVariant): TargetAndTransition {
  switch (variant) {
    case "down":
      return { opacity: 1, y: 0 }
    case "left":
    case "right":
      return { opacity: 1, x: 0 }
    case "scale":
      return { opacity: 1, y: 0, scale: 1 }
    case "mask":
      return { opacity: 1, y: 0 }
    case "up":
    default:
      return { opacity: 1, y: 0, scale: 1 }
  }
}

export default function ScrollReveal({
  children,
  variant = "up",
  delay = 0,
  duration = 0.56,
  amount = 0.08,
  once = false,
  className,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(containerRef, { once, amount })
  const shouldReduceMotion = useReducedMotion()

  const isMask = variant === "mask"
  const fillHeight = Boolean(className?.includes("h-full"))
  const wrapperClassName = [
    isMask ? "overflow-hidden pb-1 -mb-1" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div ref={containerRef} className={wrapperClassName || undefined}>
      <motion.div
        className={fillHeight ? "h-full" : undefined}
        initial={shouldReduceMotion ? { opacity: 1 } : getHiddenState(variant)}
        animate={
          shouldReduceMotion || isInView
            ? getVisibleState(variant)
            : getHiddenState(variant)
        }
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : {
                duration: isInView ? duration : 0.28,
                delay: isInView ? delay : 0,
                ease: EDITORIAL_EASE,
              }
        }
      >
        {children}
      </motion.div>
    </div>
  )
}

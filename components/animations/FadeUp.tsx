"use client"

import type { ReactNode } from "react"
import ScrollReveal from "./ScrollReveal"

export default function FadeUp({
  children,
  delay = 0,
  duration = 0.55,
  once = false,
  className,
}: {
  children: ReactNode
  delay?: number
  duration?: number
  once?: boolean
  className?: string
}) {
  return (
    <ScrollReveal
      variant="up"
      delay={delay}
      duration={duration}
      once={once}
      className={className}
    >
      {children}
    </ScrollReveal>
  )
}

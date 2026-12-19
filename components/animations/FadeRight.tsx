"use client"
import { useInView } from "react-intersection-observer"
import { motion, useReducedMotion } from "motion/react"

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const

export default function FadeRight({ children, delay = 0, duration = 0.55 }: { children: React.ReactNode; delay?: number; duration?: number }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.15 })
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      ref={ref}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 24 }}
      animate={inView || shouldReduceMotion ? { opacity: 1, x: 0 } : {}}
      transition={shouldReduceMotion ? { duration: 0 } : { duration, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  )
}

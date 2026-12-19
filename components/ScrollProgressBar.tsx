"use client"
import { motion, useScroll, useSpring, useReducedMotion } from "motion/react"

export default function ScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: shouldReduceMotion ? scrollYProgress : scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-accent origin-left z-[70] pointer-events-none"
    />
  )
}

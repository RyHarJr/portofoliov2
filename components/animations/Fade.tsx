"use client"
import { useInView } from "react-intersection-observer"
import { motion, useReducedMotion } from "motion/react"

export default function FadeOnly({ children }: { children: React.ReactNode }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 })
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      ref={ref}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={inView || shouldReduceMotion ? { opacity: 1 } : {}}
      transition={{ duration: shouldReduceMotion ? 0 : 0.8, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  )
}

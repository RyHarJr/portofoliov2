"use client"
import { useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import ScrollReveal from "@/components/animations/ScrollReveal"

export interface TechItem {
  name: string
  svg: string
  role: string
}

export interface TechCategory {
  code: string
  title: string
  description: string
  technologies: TechItem[]
}

const EASE = [0.22, 1, 0.36, 1] as const

export default function TechStackGrid({ categories }: { categories: TechCategory[] }) {
  const [selected, setSelected] = useState<string>("All")
  const shouldReduceMotion = useReducedMotion()

  const totalCount = categories.reduce((sum, c) => sum + c.technologies.length, 0)
  const tabs = [
    { label: "All", count: totalCount },
    ...categories.map((c) => ({ label: c.title, count: c.technologies.length })),
  ]
  const visible = selected === "All" ? categories : categories.filter((c) => c.title === selected)

  return (
    <div>
      {/* Architectural Underline Filter Bar */}
      <ScrollReveal variant="up" delay={0.04}>
        <div
          role="tablist"
          aria-label="Filter skills by category"
          className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar border-b border-border-subtle mb-8"
        >
          {tabs.map((tab) => {
            const isActive = selected === tab.label
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelected(tab.label)}
                className={`relative cursor-pointer shrink-0 min-h-[44px] flex items-center gap-2 text-xs sm:text-[13px] font-semibold transition-colors ${
                  isActive
                    ? "text-text-primary"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    isActive ? "text-accent" : "text-text-secondary/65"
                  }`}
                >
                  {String(tab.count).padStart(2, "0")}
                </span>

                {isActive && (
                  <motion.span
                    layoutId="skills-filter-underline"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 34 }
                    }
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-accent"
                  />
                )}
              </button>
            )
          })}
        </div>
      </ScrollReveal>

      {/* Swiss Editorial Specification Matrix */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selected}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: EASE }}
          className="border-t border-b border-border-strong divide-y divide-border-subtle bg-foreground/45"
        >
          {visible.map((category, idx) => (
            <motion.div
              key={category.title}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.06 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.48,
                delay: shouldReduceMotion ? 0 : idx * 0.05,
                ease: EASE,
              }}
              className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              {/* Domain Header Column */}
              <div className="lg:col-span-4 p-6 sm:p-7 lg:p-8 flex flex-col justify-between bg-background/60 lg:border-r border-b lg:border-b-0 border-border-subtle">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-accent">
                      DOMAIN {category.code}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-text-secondary tabular-nums">
                      {String(category.technologies.length).padStart(2, "0")} Tools
                    </span>
                  </div>
                  <h3 className="font-display text-3xl sm:text-[2rem] font-bold uppercase tracking-[-0.01em] leading-none text-text-primary mb-3">
                    {category.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                    {category.description}
                  </p>
                </div>
              </div>

              {/* Flush Precision Hairline Cells (1-col <380px, 2-col phones, 3-col tablet+) */}
              <div className="lg:col-span-8 grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 gap-px bg-border-subtle">
                {category.technologies.map((tech) => (
                  <div
                    key={tech.name}
                    className="group relative bg-foreground hover:bg-background p-3.5 sm:p-5 flex items-center gap-3 sm:gap-3.5 transition-colors duration-200"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 bottom-0 w-[2px] bg-accent scale-y-0 group-hover:scale-y-100 origin-top transition-transform duration-200"
                    />
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-background group-hover:bg-foreground border border-border-subtle flex items-center justify-center shrink-0 transition-colors">
                      <Image
                        src={tech.svg}
                        alt={tech.name}
                        width={20}
                        height={20}
                        className="w-5 h-5 object-contain group-hover:scale-110 transition-transform duration-200"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs sm:text-[13px] font-semibold text-text-primary group-hover:text-accent transition-colors block truncate">
                        {tech.name}
                      </span>
                      <span className="font-mono text-[10px] text-text-secondary block truncate mt-0.5">
                        {tech.role}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

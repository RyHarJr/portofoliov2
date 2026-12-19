"use client"
import { useState, type ReactNode } from "react"
import dynamic from "next/dynamic"
import { motion, useReducedMotion } from "motion/react"
import ScrollReveal from "@/components/animations/ScrollReveal"
import {
  DEFAULT_SITE_CONTENT,
  type ContactContent,
  type ContactIconKey,
} from "@/lib/site-content"

const ChatModal = dynamic(() => import("@/components/ChatModal"), {
  ssr: false,
})

const EASE = [0.22, 1, 0.36, 1] as const

const CHANNEL_ICONS: Record<ContactIconKey, ReactNode> = {
  email: (
    <svg className="w-4 h-4" aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  whatsapp: (
    <svg className="w-4 h-4" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  ),
  github: (
    <svg className="w-4 h-4" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  ),
  linkedin: (
    <svg className="w-4 h-4" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  ),
  instagram: (
    <svg className="w-4 h-4" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  ),
  tiktok: (
    <svg className="w-4 h-4" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93v7.2c0 1.95-.59 3.86-1.66 5.43-1.4 2.05-3.66 3.39-6.16 3.65-2.52.27-5.11-.27-7.23-1.66-2.09-1.37-3.52-3.48-4.04-5.89-.52-2.4-.1-4.95 1.15-7.05 1.25-2.11 3.33-3.67 5.71-4.24 2.2-.54 4.54-.31 6.6.62v4.11c-1.37-.62-2.92-.81-4.38-.49-1.46.32-2.78 1.16-3.66 2.37-.87 1.21-1.22 2.76-1.01 4.24.2 1.49.99 2.82 2.15 3.75 1.16.94 2.7 1.34 4.18 1.09 1.49-.24 2.83-1.04 3.76-2.2 1.01-1.25 1.47-2.87 1.47-4.47V.02z" />
    </svg>
  ),
  website: (
    <svg className="w-4 h-4" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
    </svg>
  ),
}

export default function Contact({
  content = DEFAULT_SITE_CONTENT.contact,
}: {
  content?: ContactContent
}) {
  const [isOpenChat, setIsOpenChat] = useState(false)
  const [hasOpenedChat, setHasOpenedChat] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  const handleOpenChat = () => {
    setHasOpenedChat(true)
    setIsOpenChat(true)
  }

  return (
    <section
      id="contacts"
      className="relative w-full bg-dark-band-bg text-dark-band-text pt-16 sm:pt-24 md:pt-28 pb-14 sm:pb-20 overflow-x-clip"
    >
      {/* Matching architectural dark studio bookend depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-[520px] h-[520px] rounded-full bg-accent/[0.045] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #f4f4f1 1px, transparent 1px), linear-gradient(to bottom, #f4f4f1 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 80% 70% at 50% 35%, black 30%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 35%, black 30%, transparent 100%)",
        }}
      />

      <div className="relative z-10 max-w-7xl 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top Architectural Metadata Rail */}
        <ScrollReveal variant="up" amount={0.1}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-7 mb-10 sm:mb-12 border-b border-dark-band-border">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent font-medium">
                {content.eyebrow}
              </span>
              <span className="hidden sm:inline text-dark-band-border" aria-hidden="true">
                |
              </span>
              <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.18em] text-dark-band-muted">
                {content.locationTag}
              </span>
            </div>

            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-dark-band-muted">
              {String(content.channels.length).padStart(2, "0")} Direct Channels
            </span>
          </div>
        </ScrollReveal>

        {/* Top Editorial Closing Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-dark-band-border">
          <ScrollReveal variant="mask">
            <h2 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold uppercase tracking-[-0.02em] leading-[0.92] text-dark-band-text">
              {content.headingLead} <span className="text-accent">{content.headingAccent}</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-dark-band-muted max-w-xl leading-[1.75]">
              {content.intro}
            </p>
          </ScrollReveal>

          <ScrollReveal variant="right" delay={0.08} className="w-full lg:w-auto shrink-0">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${content.email}`}
                className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-accent hover:bg-accent-hover text-white px-5 sm:px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                <span>Email Me</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
              <button
                type="button"
                onClick={handleOpenChat}
                className="cursor-pointer flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-dark-band-border hover:border-dark-band-text text-dark-band-text px-5 sm:px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                <span>Ask RyHar AI</span>
              </button>
            </div>
          </ScrollReveal>
        </div>

        {/* Bottom Split: Numbered 2-Column Hairline Channel Directory + Coordinate Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-10 items-center">
          {/* Left: Numbered 2-Column Hairline Channel Directory */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {content.channels.map((channel, idx) => (
              <motion.a
                key={`${channel.name}-${idx}`}
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.06 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.45,
                  delay: shouldReduceMotion ? 0 : idx * 0.045,
                  ease: EASE,
                }}
                className="group relative py-4 border-b border-dark-band-border flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="font-mono text-[10px] text-dark-band-muted/60 group-hover:text-accent transition-colors tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="w-9 h-9 rounded-lg bg-dark-band-surface border border-dark-band-border flex items-center justify-center text-dark-band-muted group-hover:text-white group-hover:bg-accent group-hover:border-accent transition-colors shrink-0">
                    {CHANNEL_ICONS[channel.iconKey] ?? CHANNEL_ICONS.website}
                  </span>
                  <div className="min-w-0">
                    <span className="text-sm font-semibold text-dark-band-text group-hover:text-accent transition-colors block leading-tight">
                      {channel.name}
                    </span>
                    <span className="font-mono text-[11px] text-dark-band-muted truncate block mt-0.5">
                      {channel.handle}
                    </span>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="text-sm text-dark-band-muted group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                >
                  ↗
                </span>
              </motion.a>
            ))}
          </div>

          {/* Right: Sleek Dark-Toned Map seamlessly integrated into dark canvas */}
          <div className="lg:col-span-5">
            <ScrollReveal variant="scale" delay={0.1}>
              <div className="relative h-[250px] sm:h-[270px] w-full rounded-xl overflow-hidden border border-dark-band-border bg-dark-band-surface group">
                <div className="absolute top-3 left-3 z-10 bg-dark-band-bg/90 backdrop-blur-md px-3.5 py-2 rounded-lg border border-dark-band-border pointer-events-none">
                  <p className="text-xs font-semibold text-dark-band-text leading-tight">
                    {content.mapLocationTitle}
                  </p>
                  <p className="font-mono text-[10px] text-dark-band-muted">{content.mapCoords}</p>
                </div>
                <iframe
                  title={`Lokasi ${content.mapLocationTitle}`}
                  src={content.mapEmbedUrl}
                  className="w-full h-full border-0 grayscale invert-[0.92] hue-rotate-180 contrast-[0.92] opacity-85 group-hover:invert-0 group-hover:hue-rotate-0 group-hover:grayscale-0 group-hover:contrast-100 group-hover:opacity-100 transition-all duration-700"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* Floating Minimal Ask AI Pill */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 lg:bottom-7 lg:right-7 z-40">
        <motion.button
          type="button"
          whileHover={shouldReduceMotion ? undefined : { y: -2 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          aria-label="Open RyHar AI Assistant"
          onClick={handleOpenChat}
          className="cursor-pointer bg-accent hover:bg-accent-hover text-white h-11 sm:h-12 px-4 sm:px-5 rounded-full shadow-lg transition-colors duration-200 flex items-center gap-2 text-xs font-semibold tracking-wide"
        >
          <svg className="w-4 h-4 shrink-0" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          <span>Ask AI</span>
        </motion.button>
      </div>

      {hasOpenedChat && <ChatModal isOpen={isOpenChat} onClose={() => setIsOpenChat(false)} />}
    </section>
  )
}

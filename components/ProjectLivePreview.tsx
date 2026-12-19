"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { useInView } from "motion/react"

const VIRTUAL_WIDTH = 1280
const VIRTUAL_HEIGHT = 720

interface ProjectLivePreviewProps {
  title: string
  imagePath: string
  liveDemoUrl: string
  useLivePreview?: boolean
  interactive?: boolean
  sizes?: string
  showLiveBadge?: boolean
}

function isEmbeddableExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false
    if (typeof window !== "undefined" && parsed.origin === window.location.origin) {
      return false
    }
    return true
  } catch {
    return false
  }
}

function buildThemedIframeUrl(rawUrl: string, theme: "light" | "dark"): { src: string; origin: string | null } {
  try {
    const parsed = new URL(rawUrl)
    parsed.searchParams.set("theme", theme)
    return { src: parsed.toString(), origin: parsed.origin }
  } catch {
    return { src: rawUrl, origin: null }
  }
}

export default function ProjectLivePreview({
  title,
  imagePath,
  liveDemoUrl,
  useLivePreview = false,
  interactive = false,
  sizes = "(max-width: 1024px) 94vw, 680px",
  showLiveBadge = true,
}: ProjectLivePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const isNearViewport = useInView(containerRef, { once: true, margin: "240px 0px" })

  const [metrics, setMetrics] = useState<{ scale: number; canEmbed: boolean }>({
    scale: 0.4,
    canEmbed: false,
  })
  const [iframeLoaded, setIframeLoaded] = useState(false)
  const [theme, setTheme] = useState<"light" | "dark">("light")

  // Watch portfolio Light/Dark mode (`<html class="dark">`) in real time
  useEffect(() => {
    const root = document.documentElement
    const readTheme = (): "light" | "dark" =>
      root.classList.contains("dark") ? "dark" : "light"

    const observer = new MutationObserver(() => {
      setTheme(readTheme())
    })
    observer.observe(root, { attributes: true, attributeFilter: ["class"] })

    // Sync initial theme asynchronously inside rAF to stay clean with React 19 lint rules
    const rafId = requestAnimationFrame(() => setTheme(readTheme()))
    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [])

  // Measure container width and compute crisp 1280x720 desktop scale
  useEffect(() => {
    const el = containerRef.current
    if (!el || !useLivePreview) return

    const update = () => {
      const width = el.clientWidth
      if (width <= 0) return
      setMetrics({
        scale: width / VIRTUAL_WIDTH,
        canEmbed: isEmbeddableExternalUrl(liveDemoUrl),
      })
    }

    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [liveDemoUrl, useLivePreview])

  const { src: themedSrc, origin: targetOrigin } = useMemo(
    () => buildThemedIframeUrl(liveDemoUrl, theme),
    [liveDemoUrl, theme],
  )

  // Notify embedded site via postMessage whenever portfolio theme changes
  useEffect(() => {
    if (!iframeLoaded || !targetOrigin) return
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: "ryhar-theme", theme },
        targetOrigin,
      )
    } catch {
      // Cross-origin frame unavailable
    }
  }, [iframeLoaded, targetOrigin, theme])

  const shouldRenderIframe = useLivePreview && metrics.canEmbed && isNearViewport

  return (
    <div
      ref={containerRef}
      style={{ colorScheme: theme }}
      className="relative aspect-video w-full overflow-hidden bg-thirdary dark:bg-[#111315] transition-colors"
    >
      {/* Crisp 16:9 Cover Image (instant poster & fallback if iframe disabled or loading) */}
      <Image
        src={imagePath}
        alt={title}
        fill
        unoptimized={
          imagePath.startsWith("/api/uploads/") ||
          imagePath.startsWith("/images/uploads/")
        }
        sizes={sizes}
        className={`object-cover transition-all duration-500 ease-out ${
          interactive ? "" : "group-hover:scale-[1.03]"
        }`}
      />

      {/* Scaled Desktop 1280x720 Live Website Iframe */}
      {shouldRenderIframe && (
        <div
          className={`absolute inset-0 overflow-hidden transition-opacity duration-500 ${
            iframeLoaded ? "opacity-100" : "opacity-0"
          } ${interactive ? "pointer-events-auto" : "pointer-events-none"}`}
        >
          <iframe
            ref={iframeRef}
            title={`Live preview of ${title}`}
            src={themedSrc}
            loading="lazy"
            tabIndex={interactive ? 0 : -1}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            referrerPolicy="no-referrer"
            onLoad={() => {
              setIframeLoaded(true)
              if (targetOrigin) {
                try {
                  iframeRef.current?.contentWindow?.postMessage(
                    { type: "ryhar-theme", theme },
                    targetOrigin,
                  )
                } catch {
                  // Ignore cross-origin postMessage errors
                }
              }
            }}
            style={{
              width: `${VIRTUAL_WIDTH}px`,
              height: `${VIRTUAL_HEIGHT}px`,
              transform: `scale(${metrics.scale})`,
              transformOrigin: "top left",
              colorScheme: theme,
            }}
            className="border-0 bg-background block"
          />
        </div>
      )}

      {/* Subtle Theme-Adaptive Live Indicator Pill */}
      {showLiveBadge && shouldRenderIframe && (
        <div className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-foreground/90 dark:bg-[#111315]/85 backdrop-blur-md border border-border-subtle dark:border-white/12 font-mono text-[9.5px] uppercase tracking-[0.16em] text-text-primary dark:text-[#f4f4f1] shadow-xs">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              iframeLoaded ? "bg-accent animate-pulse" : "bg-amber-500"
            }`}
            aria-hidden="true"
          />
          <span>{iframeLoaded ? "Live Preview" : "Loading Live"}</span>
        </div>
      )}
    </div>
  )
}

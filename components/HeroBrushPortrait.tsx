"use client"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { motion, useReducedMotion } from "motion/react"

interface TrailPoint {
  x: number
  y: number
  createdAt: number
  size: number
}

interface HeroBrushPortraitProps {
  baseSrc: string
  artSrc: string
  alt: string
  showFullArt: boolean
  onToggleFullArt: () => void
  /** Ref to the full Hero section so brush points work seamlessly as the cursor sweeps across the hero */
  heroSectionRef: React.RefObject<HTMLElement | null>
}

const TRAIL_LIFETIME_MS = 1050
const BASE_BRUSH_RADIUS = 68

/**
 * Frameless transparent PNG Hero Portrait with 60fps fluid canvas brush-trail reveal.
 * Listens to pointer movement across the entire Hero section so sweeping from anywhere
 * in the Hero seamlessly paints the color artwork whenever the cursor crosses the portrait.
 */
export default function HeroBrushPortrait({
  baseSrc,
  artSrc,
  alt,
  showFullArt,
  onToggleFullArt,
  heroSectionRef,
}: HeroBrushPortraitProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const artImageRef = useRef<HTMLImageElement | null>(null)
  const pointsRef = useRef<TrailPoint[]>([])
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)
  const sizeRef = useRef<{ w: number; h: number }>({ w: 1, h: 1 })
  const [artReady, setArtReady] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const img = new window.Image()
    img.src = artSrc
    img.onload = () => {
      artImageRef.current = img
      setArtReady(true)
    }
  }, [artSrc])

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const resize = () => {
      const w = container.offsetWidth
      const h = container.offsetHeight
      sizeRef.current = { w: Math.max(1, w), h: Math.max(1, h) }
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`

      if (!maskCanvasRef.current) {
        maskCanvasRef.current = document.createElement("canvas")
      }
      maskCanvasRef.current.width = canvas.width
      maskCanvasRef.current.height = canvas.height
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  // Gentle introductory brushstroke after mount so the interactive reveal is immediately visible
  useEffect(() => {
    if (shouldReduceMotion || !artReady || showFullArt) return

    let step = 0
    const totalSteps = 22
    let sweepInterval: ReturnType<typeof setInterval> | undefined

    const timer = setTimeout(() => {
      const { w, h } = sizeRef.current
      sweepInterval = setInterval(() => {
        if (step > totalSteps) {
          if (sweepInterval) clearInterval(sweepInterval)
          return
        }
        const t = step / totalSteps
        const x = w * (0.18 + t * 0.64)
        const y = h * (0.68 - Math.sin(t * Math.PI) * 0.22)
        pointsRef.current.push({
          x,
          y,
          createdAt: performance.now(),
          size: BASE_BRUSH_RADIUS * 0.95,
        })
        step += 1
      }, 24)
    }, 1250)

    return () => {
      clearTimeout(timer)
      if (sweepInterval) clearInterval(sweepInterval)
    }
  }, [artReady, shouldReduceMotion, showFullArt])

  // Track pointer movement anywhere in the Hero section and project cleanly onto portrait canvas
  useEffect(() => {
    const heroEl = heroSectionRef.current
    if (!heroEl || shouldReduceMotion) return

    const pushClientPoint = (clientX: number, clientY: number) => {
      if (showFullArt) return
      const container = containerRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      // Map viewport coordinates cleanly into unscaled local canvas coordinates
      const { w, h } = sizeRef.current
      const x = ((clientX - rect.left) / rect.width) * w
      const y = ((clientY - rect.top) / rect.height) * h

      // Only record brush points within generous margin of the portrait bounds
      const margin = BASE_BRUSH_RADIUS + 20
      if (x < -margin || x > w + margin || y < -margin || y > h + margin) {
        lastPointRef.current = null
        return
      }

      const now = performance.now()
      const prev = lastPointRef.current
      if (prev) {
        const dist = Math.hypot(x - prev.x, y - prev.y)
        const steps = Math.min(8, Math.ceil(dist / 14))
        for (let s = 1; s <= steps; s++) {
          const ratio = s / steps
          pointsRef.current.push({
            x: prev.x + (x - prev.x) * ratio,
            y: prev.y + (y - prev.y) * ratio,
            createdAt: now,
            size: BASE_BRUSH_RADIUS,
          })
        }
      } else {
        pointsRef.current.push({ x, y, createdAt: now, size: BASE_BRUSH_RADIUS })
      }

      lastPointRef.current = { x, y }
      if (pointsRef.current.length > 90) {
        pointsRef.current = pointsRef.current.slice(-90)
      }
    }

    const onMove = (e: PointerEvent) => pushClientPoint(e.clientX, e.clientY)
    const onDown = (e: PointerEvent) => pushClientPoint(e.clientX, e.clientY)
    const onLeave = () => {
      lastPointRef.current = null
    }

    heroEl.addEventListener("pointermove", onMove, { passive: true })
    heroEl.addEventListener("pointerdown", onDown, { passive: true })
    heroEl.addEventListener("pointerleave", onLeave)
    return () => {
      heroEl.removeEventListener("pointermove", onMove)
      heroEl.removeEventListener("pointerdown", onDown)
      heroEl.removeEventListener("pointerleave", onLeave)
    }
  }, [heroSectionRef, shouldReduceMotion, showFullArt])

  // 60fps fluid ribbon compositing loop (both images are 1:1 aligned square transparent PNGs)
  useEffect(() => {
    if (shouldReduceMotion || !artReady) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    let rafId = 0

    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const cw = canvas.width
      const ch = canvas.height

      ctx.clearRect(0, 0, cw, ch)

      const activePoints = pointsRef.current.filter((p) => now - p.createdAt < TRAIL_LIFETIME_MS)
      pointsRef.current = activePoints

      const artImg = artImageRef.current
      const maskCanvas = maskCanvasRef.current
      const maskCtx = maskCanvas?.getContext("2d")

      if (!showFullArt && activePoints.length > 0 && artImg && maskCanvas && maskCtx) {
        maskCtx.clearRect(0, 0, cw, ch)
        maskCtx.save()
        maskCtx.scale(dpr, dpr)
        maskCtx.lineCap = "round"
        maskCtx.lineJoin = "round"

        for (let i = 0; i < activePoints.length; i++) {
          const pt = activePoints[i]
          const age = (now - pt.createdAt) / TRAIL_LIFETIME_MS
          const life = Math.max(0, 1 - age)
          const eased = life * life * (3 - 2 * life)
          const r = pt.size * eased

          if (r < 2) continue

          maskCtx.fillStyle = "#ffffff"
          maskCtx.beginPath()
          maskCtx.arc(pt.x, pt.y, r, 0, Math.PI * 2)
          maskCtx.fill()

          if (i > 0) {
            const prev = activePoints[i - 1]
            const prevAge = (now - prev.createdAt) / TRAIL_LIFETIME_MS
            const prevLife = Math.max(0, 1 - prevAge)
            const prevR = prev.size * (prevLife * prevLife * (3 - 2 * prevLife))
            const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y)
            if (dist < 180) {
              maskCtx.strokeStyle = "#ffffff"
              maskCtx.lineWidth = (r + prevR) * 0.96
              maskCtx.beginPath()
              maskCtx.moveTo(prev.x, prev.y)
              maskCtx.lineTo(pt.x, pt.y)
              maskCtx.stroke()
            }
          }
        }
        maskCtx.restore()

        // Draw art PNG clipped strictly inside the brush trail
        ctx.save()
        ctx.drawImage(maskCanvas, 0, 0)
        ctx.globalCompositeOperation = "source-in"
        ctx.drawImage(artImg, 0, 0, cw, ch)
        ctx.restore()
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => cancelAnimationFrame(rafId)
  }, [artReady, shouldReduceMotion, showFullArt])

  return (
    <div className="relative w-full max-w-[300px] sm:max-w-[400px] md:max-w-[460px] lg:max-w-[640px] xl:max-w-[700px] mx-auto select-none">
      <div
        ref={containerRef}
        onClick={onToggleFullArt}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onToggleFullArt()
          }
        }}
        aria-label={showFullArt ? "Switch to monochrome portrait" : "Reveal full color art portrait"}
        className="relative aspect-square w-full max-h-[min(56svh,420px)] md:max-h-[min(52svh,460px)] lg:max-h-[calc(100svh-5.5rem)] cursor-pointer origin-bottom scale-100 sm:scale-[1.04] lg:scale-[1.08]"
      >
        {/* Base Transparent PNG Cutout */}
        <Image
          src={baseSrc}
          alt={alt}
          fill
          priority
          unoptimized={
            baseSrc.startsWith("/api/uploads/") || baseSrc.startsWith("/images/uploads/")
          }
          sizes="(max-width: 768px) 92vw, (max-width: 1440px) 620px, 740px"
          className="object-contain object-bottom"
        />

        {/* Full Color Art Transparent PNG Layer (smoothly revealed on toggle) */}
        <motion.div
          initial={false}
          animate={{
            clipPath: showFullArt ? "circle(140% at 50% 50%)" : "circle(0% at 50% 50%)",
            opacity: showFullArt ? 1 : 0,
          }}
          transition={{ duration: shouldReduceMotion ? 0.15 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 pointer-events-none"
        >
          <Image
            src={artSrc}
            alt={`${alt} color graphic illustration`}
            fill
            unoptimized={
              artSrc.startsWith("/api/uploads/") || artSrc.startsWith("/images/uploads/")
            }
            sizes="(max-width: 768px) 92vw, (max-width: 1440px) 620px, 740px"
            className="object-contain object-bottom"
          />
        </motion.div>

        {/* Live 60fps Fluid Brush-Trail Reveal Canvas */}
        {!shouldReduceMotion && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-10"
          />
        )}
      </div>
    </div>
  )
}

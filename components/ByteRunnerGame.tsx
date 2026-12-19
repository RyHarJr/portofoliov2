"use client"
import { useCallback, useEffect, useRef, useState } from "react"

type GameStatus = "idle" | "playing" | "paused" | "gameover"

interface Obstacle {
  x: number
  y: number
  w: number
  h: number
  kind: "bug" | "stack" | "drone"
  label: string
  passed: boolean
}

interface Token {
  x: number
  y: number
  r: number
  collected: boolean
  pulse: number
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
}

interface FloatingScore {
  x: number
  y: number
  text: string
  life: number
}

const LOGICAL_W = 900
const LOGICAL_H = 320
const GROUND_Y = 264
const PLAYER_X = 96
const STAND_W = 34
const STAND_H = 48
const DUCK_W = 44
const DUCK_H = 26
const GRAVITY = 2150
const JUMP_VELOCITY = -725
const HIGH_SCORE_KEY = "ryhar_byte_runner_best"

function playTone(
  audioCtxRef: React.MutableRefObject<AudioContext | null>,
  muted: boolean,
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType = "triangle",
  gainValue = 0.08,
) {
  if (muted || typeof window === "undefined") return
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx()
    }
    const ctx = audioCtxRef.current
    if (ctx.state === "suspended") {
      void ctx.resume()
    }
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), ctx.currentTime + duration)
    gain.gain.setValueAtTime(gainValue, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + duration)
  } catch {
    // Audio unavailable or blocked
  }
}

export default function ByteRunnerGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)

  const [status, setStatus] = useState<GameStatus>("idle")
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [speedMult, setSpeedMult] = useState(1)
  const [muted, setMuted] = useState(false)

  const statusRef = useRef<GameStatus>("idle")
  const mutedRef = useRef(false)
  const bestRef = useRef(0)

  // Mutable 60fps simulation state
  const simRef = useRef({
    playerY: GROUND_Y - STAND_H,
    playerVy: 0,
    ducking: false,
    grounded: true,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    runCycle: 0,
    speed: 370,
    distance: 0,
    bonusScore: 0,
    groundOffset: 0,
    spawnTimer: 0.9,
    tokenTimer: 1.6,
    shakeTime: 0,
    obstacles: [] as Obstacle[],
    tokens: [] as Token[],
    particles: [] as Particle[],
    popups: [] as FloatingScore[],
  })

  useEffect(() => {
    mutedRef.current = muted
  }, [muted])

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(HIGH_SCORE_KEY) || "0")
      if (!Number.isNaN(saved) && saved > 0) {
        bestRef.current = saved
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setBestScore(saved)
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  const spawnParticles = (x: number, y: number, color: string, count: number) => {
    const sim = simRef.current
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const spd = 60 + Math.random() * 190
      sim.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.25,
        size: 2.5 + Math.random() * 3,
        color,
      })
    }
  }

  const resetAndStart = useCallback(() => {
    const sim = simRef.current
    sim.playerY = GROUND_Y - STAND_H
    sim.playerVy = 0
    sim.ducking = false
    sim.grounded = true
    sim.coyoteTimer = 0
    sim.jumpBufferTimer = 0
    sim.runCycle = 0
    sim.speed = 370
    sim.distance = 0
    sim.bonusScore = 0
    sim.groundOffset = 0
    sim.spawnTimer = 0.85
    sim.tokenTimer = 1.4
    sim.shakeTime = 0
    sim.obstacles = []
    sim.tokens = []
    sim.particles = []
    sim.popups = []

    statusRef.current = "playing"
    setStatus("playing")
    setScore(0)
    setSpeedMult(1)
    playTone(audioCtxRef, mutedRef.current, 320, 560, 0.1, "triangle", 0.07)
  }, [])

  const triggerJump = useCallback(() => {
    if (statusRef.current === "idle" || statusRef.current === "gameover") {
      resetAndStart()
      return
    }
    if (statusRef.current === "paused") {
      statusRef.current = "playing"
      setStatus("playing")
      return
    }

    const sim = simRef.current
    sim.jumpBufferTimer = 0.14
  }, [resetAndStart])

  const releaseJump = useCallback(() => {
    const sim = simRef.current
    if (sim.playerVy < -260) {
      sim.playerVy *= 0.58 // Variable jump height on short tap
    }
  }, [])

  const setDucking = useCallback((active: boolean) => {
    const sim = simRef.current
    if (sim.ducking === active) return
    sim.ducking = active
    if (sim.grounded) {
      // Snap cleanly between standing and crouching height while staying grounded
      sim.playerY = GROUND_Y - (active ? DUCK_H : STAND_H)
    } else if (active && sim.playerVy < 420) {
      sim.playerVy = 560 // Crisp fast-drop in midair
    }
  }, [])

  const togglePause = useCallback(() => {
    if (statusRef.current === "playing") {
      statusRef.current = "paused"
      setStatus("paused")
    } else if (statusRef.current === "paused") {
      statusRef.current = "playing"
      setStatus("playing")
    }
  }, [])

  // Keyboard controls — only preventDefault when actively playing so page scrolling stays natural
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return

      const isPlaying = statusRef.current === "playing"
      const isPaused = statusRef.current === "paused"

      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        if (isPlaying || isPaused) {
          e.preventDefault()
          if (!e.repeat) triggerJump()
        }
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        if (isPlaying) {
          e.preventDefault()
          setDucking(true)
        }
      } else if (e.code === "KeyP" && (isPlaying || isPaused)) {
        e.preventDefault()
        togglePause()
      } else if (e.code === "KeyR" && (isPlaying || statusRef.current === "gameover")) {
        e.preventDefault()
        resetAndStart()
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        releaseJump()
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        setDucking(false)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
    }
  }, [triggerJump, releaseJump, setDucking, togglePause, resetAndStart])

  // Main 60fps Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = LOGICAL_W * dpr
    canvas.height = LOGICAL_H * dpr

    let rafId = 0
    let lastTime = performance.now()
    let hudSyncAccum = 0

    const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath()
      ctx.roundRect(x, y, w, h, r)
      ctx.closePath()
    }

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000)
      lastTime = now
      const sim = simRef.current

      // 1. Simulation update when playing
      if (statusRef.current === "playing") {
        sim.distance += sim.speed * dt
        sim.speed = Math.min(820, 370 + sim.distance * 0.012)
        sim.groundOffset = (sim.groundOffset + sim.speed * dt) % 48
        sim.runCycle += dt * (sim.speed / 36)

        if (sim.shakeTime > 0) sim.shakeTime = Math.max(0, sim.shakeTime - dt)

        // Coyote time & jump buffer
        if (sim.grounded) {
          sim.coyoteTimer = 0.08
        } else {
          sim.coyoteTimer = Math.max(0, sim.coyoteTimer - dt)
        }
        if (sim.jumpBufferTimer > 0) {
          sim.jumpBufferTimer = Math.max(0, sim.jumpBufferTimer - dt)
        }

        if (sim.jumpBufferTimer > 0 && sim.coyoteTimer > 0) {
          sim.playerVy = JUMP_VELOCITY
          sim.grounded = false
          sim.coyoteTimer = 0
          sim.jumpBufferTimer = 0
          spawnParticles(PLAYER_X + 16, GROUND_Y - 2, "#14b8a6", 6)
          playTone(audioCtxRef, mutedRef.current, 280, 580, 0.11, "triangle", 0.07)
        }

        // Player vertical physics
        const currentH = sim.ducking && sim.grounded ? DUCK_H : STAND_H
        const floorY = GROUND_Y - currentH

        if (sim.grounded) {
          sim.playerY = floorY
          sim.playerVy = 0
        } else {
          sim.playerVy += GRAVITY * dt
          sim.playerY += sim.playerVy * dt

          const landingH = sim.ducking ? DUCK_H : STAND_H
          const landingFloorY = GROUND_Y - landingH
          if (sim.playerY >= landingFloorY) {
            if (sim.playerVy > 360) {
              spawnParticles(PLAYER_X + 16, GROUND_Y - 2, "rgba(244,244,241,0.5)", 4)
            }
            sim.playerY = landingFloorY
            sim.playerVy = 0
            sim.grounded = true
          }
        }

        // Spawn obstacles with fair spacing scaled by speed
        sim.spawnTimer -= dt
        if (sim.spawnTimer <= 0) {
          const roll = Math.random()
          const allowDrone = sim.distance > 1200
          let obs: Obstacle
          if (allowDrone && roll > 0.66) {
            // Drone 404: high clears crouching player cleanly (bottom at GROUND_Y - 38 vs DUCK_H = 26);
            // low hovers right above ground for a clear jump
            const high = Math.random() > 0.35
            obs = {
              x: LOGICAL_W + 40,
              y: high ? GROUND_Y - 60 : GROUND_Y - 32,
              w: 48,
              h: 22,
              kind: "drone",
              label: "404",
              passed: false,
            }
          } else if (roll > 0.34) {
            obs = {
              x: LOGICAL_W + 40,
              y: GROUND_Y - 50,
              w: 32,
              h: 50,
              kind: "stack",
              label: "ERR",
              passed: false,
            }
          } else {
            obs = {
              x: LOGICAL_W + 40,
              y: GROUND_Y - 36,
              w: 40,
              h: 36,
              kind: "bug",
              label: "BUG",
              passed: false,
            }
          }
          sim.obstacles.push(obs)
          const minGap = Math.max(0.75, 1.5 - (sim.speed - 370) / 900)
          sim.spawnTimer = minGap + Math.random() * 0.65
        }

        // Spawn collectible Teal API tokens safely away from obstacles
        sim.tokenTimer -= dt
        if (sim.tokenTimer <= 0) {
          const spawnX = LOGICAL_W + 60
          const nearObstacle = sim.obstacles.some((o) => Math.abs(o.x - spawnX) < 110)
          const arcY = nearObstacle ? GROUND_Y - 112 : Math.random() > 0.45 ? GROUND_Y - 96 : GROUND_Y - 40
          sim.tokens.push({
            x: spawnX,
            y: arcY,
            r: 11,
            collected: false,
            pulse: 0,
          })
          sim.tokenTimer = 1.9 + Math.random() * 1.4
        }

        // Player hitbox (slightly forgiving inset for great game feel)
        const pW = sim.ducking && sim.grounded ? DUCK_W : STAND_W
        const pH = sim.ducking && sim.grounded ? DUCK_H : STAND_H
        const hitX = PLAYER_X + 5
        const hitY = sim.playerY + 4
        const hitW = pW - 10
        const hitH = pH - 8

        // Update obstacles & check collisions
        for (const obs of sim.obstacles) {
          obs.x -= sim.speed * dt
          if (
            hitX < obs.x + obs.w - 4 &&
            hitX + hitW > obs.x + 4 &&
            hitY < obs.y + obs.h - 4 &&
            hitY + hitH > obs.y + 4
          ) {
            // Game Over
            statusRef.current = "gameover"
            sim.shakeTime = 0.22
            spawnParticles(PLAYER_X + pW / 2, sim.playerY + pH / 2, "#f43f5e", 16)
            playTone(audioCtxRef, mutedRef.current, 180, 62, 0.24, "sawtooth", 0.08)

            const finalScore = Math.floor(sim.distance / 12) + sim.bonusScore
            setScore(finalScore)
            if (finalScore > bestRef.current) {
              bestRef.current = finalScore
              setBestScore(finalScore)
              try {
                localStorage.setItem(HIGH_SCORE_KEY, String(finalScore))
              } catch {
                // Ignore storage errors
              }
            }
            setStatus("gameover")
            break
          }
        }
        sim.obstacles = sim.obstacles.filter((o) => o.x + o.w > -40)

        // Update tokens & check collection
        for (const tok of sim.tokens) {
          tok.x -= sim.speed * dt
          tok.pulse += dt * 5
          if (!tok.collected) {
            const dx = hitX + hitW / 2 - tok.x
            const dy = hitY + hitH / 2 - tok.y
            if (Math.hypot(dx, dy) < tok.r + 22) {
              tok.collected = true
              sim.bonusScore += 25
              spawnParticles(tok.x, tok.y, "#14b8a6", 10)
              sim.popups.push({ x: tok.x, y: tok.y - 10, text: "+25", life: 0.7 })
              playTone(audioCtxRef, mutedRef.current, 620, 960, 0.12, "sine", 0.07)
            }
          }
        }
        sim.tokens = sim.tokens.filter((t) => !t.collected && t.x > -30)

        // Sync React HUD ~10x/sec to avoid unnecessary React re-renders every frame
        hudSyncAccum += dt
        if (hudSyncAccum >= 0.09) {
          hudSyncAccum = 0
          const liveScore = Math.floor(sim.distance / 12) + sim.bonusScore
          setScore(liveScore)
          setSpeedMult(Number((sim.speed / 370).toFixed(1)))
        }
      }

      // Update particles & floating popups even briefly after gameover
      for (const p of sim.particles) {
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vy += 420 * dt
        p.life += dt
      }
      sim.particles = sim.particles.filter((p) => p.life < p.maxLife)

      for (const pop of sim.popups) {
        pop.y -= 42 * dt
        pop.life -= dt
      }
      sim.popups = sim.popups.filter((p) => p.life > 0)

      // 2. Render crisp editorial dark-stage Canvas
      ctx.save()
      ctx.scale(dpr, dpr)

      if (sim.shakeTime > 0) {
        const mag = sim.shakeTime * 22
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag)
      }

      // Background (#111315)
      ctx.fillStyle = "#111315"
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H)

      // Subtle architectural scrolling vertical grid lines
      ctx.strokeStyle = "rgba(244, 244, 241, 0.045)"
      ctx.lineWidth = 1
      for (let gx = -sim.groundOffset; gx < LOGICAL_W; gx += 48) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, GROUND_Y)
        ctx.stroke()
      }
      for (let gy = 48; gy < GROUND_Y; gy += 48) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(LOGICAL_W, gy)
        ctx.stroke()
      }

      // Soft ambient teal glow near horizon
      const grad = ctx.createRadialGradient(LOGICAL_W * 0.5, GROUND_Y, 10, LOGICAL_W * 0.5, GROUND_Y, 340)
      grad.addColorStop(0, "rgba(20, 184, 166, 0.08)")
      grad.addColorStop(1, "rgba(20, 184, 166, 0)")
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, LOGICAL_W, GROUND_Y)

      // Ground line & technical tick marks
      ctx.strokeStyle = "rgba(244, 244, 241, 0.22)"
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(0, GROUND_Y)
      ctx.lineTo(LOGICAL_W, GROUND_Y)
      ctx.stroke()

      ctx.fillStyle = "rgba(244, 244, 241, 0.16)"
      for (let tx = -sim.groundOffset; tx < LOGICAL_W; tx += 48) {
        ctx.fillRect(tx, GROUND_Y + 6, 10, 2)
        ctx.fillRect(tx + 22, GROUND_Y + 14, 4, 2)
      }

      // Collectible Teal Tokens
      for (const tok of sim.tokens) {
        const bob = Math.sin(tok.pulse) * 3
        ctx.save()
        ctx.translate(tok.x, tok.y + bob)
        ctx.fillStyle = "rgba(20, 184, 166, 0.2)"
        ctx.beginPath()
        ctx.arc(0, 0, tok.r + 5, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = "#14b8a6"
        ctx.beginPath()
        ctx.arc(0, 0, tok.r, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = "#0b0d0f"
        ctx.font = "700 9px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText("<>", 0, 0.5)
        ctx.restore()
      }

      // Obstacles
      for (const obs of sim.obstacles) {
        ctx.save()
        if (obs.kind === "drone") {
          // Floating 404 Drone with teal/coral warning light
          drawRoundedRect(obs.x, obs.y, obs.w, obs.h, 6)
          ctx.fillStyle = "#1e232c"
          ctx.fill()
          ctx.strokeStyle = "rgba(244, 63, 94, 0.75)"
          ctx.lineWidth = 1.5
          ctx.stroke()

          // Propeller line
          const wingOffset = Math.sin(now * 0.03) * 4
          ctx.strokeStyle = "rgba(244, 244, 241, 0.45)"
          ctx.beginPath()
          ctx.moveTo(obs.x + 6 - wingOffset, obs.y - 4)
          ctx.lineTo(obs.x + obs.w - 6 + wingOffset, obs.y - 4)
          ctx.stroke()
        } else {
          drawRoundedRect(obs.x, obs.y, obs.w, obs.h, 6)
          ctx.fillStyle = obs.kind === "stack" ? "#1e232c" : "#1a1e26"
          ctx.fill()
          ctx.strokeStyle = obs.kind === "stack" ? "rgba(244, 63, 94, 0.7)" : "rgba(251, 191, 36, 0.7)"
          ctx.lineWidth = 1.5
          ctx.stroke()
        }

        ctx.fillStyle = "#f4f4f1"
        ctx.font = "700 10px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(obs.label, obs.x + obs.w / 2, obs.y + obs.h / 2 + 0.5)
        ctx.restore()
      }

      // Draw Player (Sleek Editorial Cyber-Runner Bot)
      const isDuck = sim.ducking && sim.grounded
      const pW = isDuck ? DUCK_W : STAND_W
      const pH = isDuck ? DUCK_H : STAND_H
      const px = PLAYER_X
      const py = sim.playerY

      // Ground shadow under player
      const heightAboveGround = Math.max(0, GROUND_Y - (py + pH))
      const shadowScale = Math.max(0.35, 1 - heightAboveGround / 180)
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)"
      ctx.beginPath()
      ctx.ellipse(px + pW / 2, GROUND_Y + 2, (pW * 0.5) * shadowScale, 3.5 * shadowScale, 0, 0, Math.PI * 2)
      ctx.fill()

      // Runner body
      drawRoundedRect(px, py, pW, pH - 8, 8)
      ctx.fillStyle = "#f4f4f1"
      ctx.fill()

      // Teal visor eye strip
      drawRoundedRect(px + pW - 15, py + (isDuck ? 5 : 9), 11, 6, 3)
      ctx.fillStyle = statusRef.current === "gameover" ? "#f43f5e" : "#14b8a6"
      ctx.fill()

      // Animated legs
      ctx.fillStyle = "#f4f4f1"
      const legStride = sim.grounded && statusRef.current === "playing" ? Math.sin(sim.runCycle) * 5 : 0
      ctx.fillRect(px + 7 + legStride, py + pH - 9, 5, 9)
      ctx.fillRect(px + pW - 12 - legStride, py + pH - 9, 5, 9)

      // Particles
      for (const p of sim.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife)
        ctx.globalAlpha = alpha
        ctx.fillStyle = p.color
        ctx.fillRect(p.x, p.y, p.size, p.size)
      }
      ctx.globalAlpha = 1

      // Floating +25 popups
      for (const pop of sim.popups) {
        ctx.globalAlpha = Math.max(0, pop.life / 0.7)
        ctx.fillStyle = "#14b8a6"
        ctx.font = "700 13px monospace"
        ctx.textAlign = "center"
        ctx.fillText(pop.text, pop.x, pop.y)
      }
      ctx.globalAlpha = 1

      ctx.restore()
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div className="rounded-xl bg-foreground border border-border-strong/60 overflow-hidden shadow-[0_14px_40px_-24px_rgba(17,19,21,0.18)]">
      {/* Top Hardware Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-border-subtle bg-background/60">
        <div className="flex items-center divide-x divide-border-subtle font-mono">
          <div className="pr-3.5 sm:pr-6">
            <span className="text-[9.5px] uppercase tracking-[0.16em] text-text-secondary block">Score</span>
            <span className="text-base sm:text-xl font-bold text-text-primary tabular-nums">
              {String(score).padStart(5, "0")}
            </span>
          </div>
          <div className="px-3.5 sm:px-6">
            <span className="text-[9.5px] uppercase tracking-[0.16em] text-text-secondary block">Best</span>
            <span className="text-base sm:text-xl font-bold text-accent tabular-nums">
              {String(bestScore).padStart(5, "0")}
            </span>
          </div>
          <div className="hidden sm:block pl-6">
            <span className="text-[9.5px] uppercase tracking-[0.18em] text-text-secondary block">Speed</span>
            <span className="text-lg sm:text-xl font-bold text-text-primary tabular-nums">
              {speedMult.toFixed(1)}x
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {(status === "playing" || status === "paused") && (
            <button
              type="button"
              onClick={togglePause}
              className="cursor-pointer min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-lg border border-border-strong/60 hover:border-text-primary font-mono text-[11px] uppercase tracking-[0.1em] font-medium text-text-primary transition-colors"
            >
              {status === "paused" ? "Resume" : "Pause"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMuted((prev) => !prev)}
            aria-label={muted ? "Unmute game audio" : "Mute game audio"}
            className="cursor-pointer min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-lg border border-border-subtle hover:border-text-primary font-mono text-[11px] uppercase tracking-[0.1em] text-text-secondary hover:text-text-primary transition-colors"
          >
            {muted ? "SFX: Off" : "SFX: On"}
          </button>
          <button
            type="button"
            onClick={resetAndStart}
            className="cursor-pointer min-h-[38px] px-3.5 sm:px-4 py-1.5 rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white font-mono text-[11px] uppercase tracking-[0.12em] font-semibold transition-colors"
          >
            {status === "idle" ? "Start" : "Restart"}
          </button>
        </div>
      </div>

      {/* Interactive Game Stage (min-h-[210px] on mobile so overlays never clip) */}
      <div className="relative w-full min-h-[210px] sm:min-h-0 flex items-center bg-[#111315] select-none touch-manipulation">
        <canvas
          ref={canvasRef}
          onPointerDown={() => triggerJump()}
          onPointerUp={() => releaseJump()}
          className="w-full h-auto block aspect-[900/320] cursor-pointer"
        />

        {/* Idle Overlay */}
        {status === "idle" && (
          <div className="absolute inset-0 bg-[#111315]/70 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center">
            <span className="font-mono text-[9.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#14b8a6] mb-1.5 sm:mb-2">
              Console 01 · Endless Runner
            </span>
            <h3 className="font-display text-2xl sm:text-5xl font-bold uppercase tracking-tight text-white mb-1.5 sm:mb-2">
              BYTE RUNNER
            </h3>
            <p className="text-[11.5px] sm:text-sm text-white/75 max-w-md mb-3.5 sm:mb-5 leading-relaxed">
              Lompati <span className="font-mono text-amber-300">BUG</span> &amp; <span className="font-mono text-rose-400">ERR</span>, tunduk dari <span className="font-mono text-rose-400">404</span>, dan kumpulkan token <span className="font-mono text-[#14b8a6]">&lt;&gt;</span>.
            </p>
            <button
              type="button"
              onClick={resetAndStart}
              className="cursor-pointer min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-[#14b8a6] hover:bg-[#2dd4bf] text-[#0b0d0f] px-5 sm:px-6 py-2.5 font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] transition-colors"
            >
              <span>Play Now</span>
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        )}

        {/* Paused Overlay */}
        {status === "paused" && (
          <div className="absolute inset-0 bg-[#111315]/75 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center">
            <h3 className="font-display text-2xl sm:text-4xl font-bold uppercase text-white mb-3.5 sm:mb-4">
              PAUSED
            </h3>
            <button
              type="button"
              onClick={togglePause}
              className="cursor-pointer min-h-[42px] rounded-lg bg-[#14b8a6] hover:bg-[#2dd4bf] text-[#0b0d0f] px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] transition-colors"
            >
              Resume Game
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {status === "gameover" && (
          <div className="absolute inset-0 bg-[#111315]/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center">
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-rose-400 mb-1">
              Runtime Exception
            </span>
            <h3 className="font-display text-2xl sm:text-5xl font-bold uppercase tracking-tight text-white mb-1">
              GAME OVER
            </h3>
            <p className="font-mono text-xs sm:text-sm text-white/75 mb-3.5 sm:mb-5">
              Score: <strong className="text-white">{score}</strong> · Best:{" "}
              <strong className="text-[#14b8a6]">{bestScore}</strong>
            </p>
            <button
              type="button"
              onClick={resetAndStart}
              className="cursor-pointer min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-[#14b8a6] hover:bg-[#2dd4bf] text-[#0b0d0f] px-5 sm:px-6 py-2.5 font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] transition-colors"
            >
              <span>Play Again</span>
              <span aria-hidden="true">&#8635;</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Controls Strip (Keyboard Guide + Handheld Touch Controls) */}
      <div className="px-4 sm:px-6 py-3.5 bg-background/60 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="hidden sm:flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-text-secondary">
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-foreground border border-border-subtle text-text-primary">Space</kbd> /{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-foreground border border-border-subtle text-text-primary">&uarr;</kbd> Jump
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-foreground border border-border-subtle text-text-primary">&darr;</kbd> Duck
          </span>
          <span className="hidden md:inline">
            <kbd className="px-1.5 py-0.5 rounded bg-foreground border border-border-subtle text-text-primary">P</kbd> Pause
          </span>
        </div>

        {/* Dedicated Touch-Friendly Jump & Duck Buttons */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onPointerDown={() => setDucking(true)}
            onPointerUp={() => setDucking(false)}
            onPointerLeave={() => setDucking(false)}
            onPointerCancel={() => setDucking(false)}
            className="cursor-pointer flex-1 sm:flex-none min-h-[48px] sm:min-h-[40px] px-4 rounded-lg bg-foreground border border-border-strong/60 active:bg-thirdary font-mono text-xs sm:text-[11px] uppercase tracking-[0.1em] font-semibold text-text-primary transition-colors select-none touch-none"
          >
            Duck &darr;
          </button>
          <button
            type="button"
            onPointerDown={() => triggerJump()}
            onPointerUp={() => releaseJump()}
            className="cursor-pointer flex-1 sm:flex-none min-h-[48px] sm:min-h-[40px] px-5 rounded-lg bg-text-primary text-background active:bg-accent active:text-white font-mono text-xs sm:text-[11px] uppercase tracking-[0.1em] font-semibold transition-colors select-none touch-none"
          >
            Jump &uarr;
          </button>
        </div>
      </div>
    </div>
  )
}


"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { PLAYLIST, type Track } from "@/lib/playlist"

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00"
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, "0")}`
}

function padIndex(index: number): string {
  return String(index + 1).padStart(2, "0")
}

function EqualizerBars({ active, compact = false }: { active: boolean; compact?: boolean }) {
  const heightClass = compact ? "h-3" : "h-3.5"
  return (
    <span
      className={`inline-flex items-end gap-[2.5px] ${heightClass}`}
      aria-hidden="true"
    >
      {[
        { delay: "0ms", duration: "780ms", idle: "h-[45%]" },
        { delay: "160ms", duration: "640ms", idle: "h-[80%]" },
        { delay: "90ms", duration: "880ms", idle: "h-[55%]" },
      ].map((bar, idx) => (
        <span
          key={idx}
          className={`w-[2px] rounded-full transition-colors ${
            active
              ? "h-full bg-accent music-eq-bar"
              : `${bar.idle} bg-text-secondary/50`
          }`}
          style={
            active
              ? {
                  animationDelay: bar.delay,
                  animationDuration: bar.duration,
                }
              : undefined
          }
        />
      ))}
    </span>
  )
}

export default function MusicDrawer({ tracks = PLAYLIST }: { tracks?: Track[] }) {
  const playlist = tracks.length > 0 ? tracks : PLAYLIST
  const shouldReduceMotion = useReducedMotion()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const shouldAutoPlayRef = useRef(false)
  const isFirstMountRef = useRef(true)

  const [isOpen, setIsOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.75)
  const [isMuted, setIsMuted] = useState(false)
  const [repeatOne, setRepeatOne] = useState(false)
  const [audioError, setAudioError] = useState<string | null>(null)

  const safeIndex = currentIndex < playlist.length ? currentIndex : 0
  const currentTrack = playlist[safeIndex] ?? playlist[0]

  // Close drawer on Escape
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen])

  // Sync volume & mute to audio element
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
    audio.muted = isMuted
  }, [volume, isMuted])

  // Reload audio source when track changes and auto-play if requested
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentTrack) return

    if (isFirstMountRef.current) {
      isFirstMountRef.current = false
      return
    }

    audio.load()
    if (shouldAutoPlayRef.current) {
      const playPromise = audio.play()
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          setIsPlaying(false)
          setIsLoading(false)
        })
      }
    }
  }, [currentTrack])

  if (!currentTrack) return null

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  const selectTrack = (nextIndex: number, autoPlay: boolean) => {
    const normalizedIndex = (nextIndex + playlist.length) % playlist.length
    const isSameTrack = normalizedIndex === safeIndex

    setAudioError(null)

    if (isSameTrack) {
      const audio = audioRef.current
      if (!audio) return
      if (autoPlay && !isPlaying) {
        setIsLoading(true)
        audio.play().catch(() => {
          setIsPlaying(false)
          setIsLoading(false)
        })
      } else if (isPlaying) {
        audio.pause()
      }
      return
    }

    shouldAutoPlayRef.current = autoPlay
    setCurrentTime(0)
    setDuration(0)
    setIsLoading(autoPlay)
    if (!autoPlay) {
      setIsPlaying(false)
    }
    setCurrentIndex(normalizedIndex)
  }

  const handleTogglePlay = () => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      shouldAutoPlayRef.current = false
      audio.pause()
      return
    }

    setAudioError(null)
    setIsLoading(true)
    shouldAutoPlayRef.current = true

    // If audio previously errored, reload before retrying
    if (audio.error) {
      audio.load()
    }

    const playPromise = audio.play()
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        setIsPlaying(false)
        setIsLoading(false)
        setAudioError(
          `File "${currentTrack.src}" belum tersedia. Taruh file audio di public/audio/ atau sesuaikan lib/playlist.ts.`
        )
      })
    }
  }

  const handlePrev = () => {
    const audio = audioRef.current
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0
      setCurrentTime(0)
      return
    }
    selectTrack(currentIndex - 1, isPlaying)
  }

  const handleNext = () => {
    selectTrack(currentIndex + 1, isPlaying)
  }

  const handleSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(event.target.value)
    setCurrentTime(nextTime)
    if (audioRef.current && Number.isFinite(nextTime)) {
      audioRef.current.currentTime = nextTime
    }
  }

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextVolume = Number(event.target.value)
    setVolume(nextVolume)
    if (nextVolume > 0 && isMuted) {
      setIsMuted(false)
    }
  }

  const handleEnded = () => {
    const audio = audioRef.current
    if (repeatOne && audio) {
      audio.currentTime = 0
      setCurrentTime(0)
      audio.play().catch(() => setIsPlaying(false))
      return
    }
    if (playlist.length === 1 && audio) {
      setIsPlaying(false)
      setCurrentTime(0)
      return
    }
    selectTrack(safeIndex + 1, true)
  }

  return (
    <>
      {/* Persistent audio element so music keeps playing while drawer is closed */}
      <audio
        ref={audioRef}
        src={currentTrack.src}
        preload="none"
        onLoadedMetadata={(e) => {
          const target = e.currentTarget
          if (Number.isFinite(target.duration)) {
            setDuration(target.duration)
          }
          setAudioError(null)
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime)
        }}
        onPlay={() => {
          setIsPlaying(true)
          setIsLoading(false)
          setAudioError(null)
        }}
        onPause={() => {
          setIsPlaying(false)
          setIsLoading(false)
        }}
        onWaiting={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        onEnded={handleEnded}
        onError={() => {
          setIsPlaying(false)
          setIsLoading(false)
          shouldAutoPlayRef.current = false
          setAudioError(
            `File "${currentTrack.src}" belum tersedia. Taruh file audio di public/audio/ atau sesuaikan lib/playlist.ts.`
          )
        }}
      />

      {/* Mobile & Tablet Backdrop when drawer is open */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Mobile & Tablet Bottom-Left Trigger Pill (symmetric with bottom-right Ask AI, zero mid-screen overlap) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
            onClick={() => setIsOpen(true)}
            aria-expanded={isOpen}
            aria-controls="music-drawer-panel"
            aria-label="Buka pemutar lagu"
            className="lg:hidden fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-40 cursor-pointer h-11 px-4 rounded-full bg-foreground/95 backdrop-blur-xl border border-border-strong/70 text-text-primary shadow-lg flex items-center gap-2.5 text-xs font-semibold tracking-wide hover:border-accent transition-colors"
          >
            <EqualizerBars active={isPlaying} compact />
            <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
              {isPlaying ? "Playing" : "Music"}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Edge-docked sliding drawer container */}
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-50 lg:z-40 pointer-events-none">
        <motion.aside
          aria-label="Music Player"
          initial={false}
          animate={{ x: isOpen ? "0%" : "100%" }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.42, ease: EASE_OUT_EXPO }
          }
          className="relative pointer-events-auto w-[min(336px,calc(100vw-16px))] lg:w-[336px]"
        >
          {/* Welded Edge Pull-Tab (Desktop lg+ only so it never blocks narrow mobile/tablet content) */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls="music-drawer-panel"
            aria-label={isOpen ? "Tutup pemutar lagu" : "Buka pemutar lagu"}
            className="hidden lg:flex group absolute right-full top-1/2 -translate-y-1/2 flex-col items-center justify-center gap-2.5 w-10 py-3.5 rounded-l-xl border border-r-0 border-border-subtle bg-foreground/95 backdrop-blur-xl text-text-primary shadow-[-6px_12px_28px_-8px_rgba(17,19,21,0.16)] dark:shadow-[-6px_14px_30px_-8px_rgba(0,0,0,0.6)] hover:border-border-strong transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {/* Chevron direction indicator */}
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`w-3.5 h-3.5 text-text-secondary group-hover:text-accent transition-transform duration-300 ${
                isOpen ? "rotate-180" : "rotate-0"
              }`}
              aria-hidden="true"
            >
              <path d="M10 3.5L5.5 8L10 12.5" />
            </svg>

            {/* Vertical label */}
            <span
              className={`font-mono text-[9.5px] font-medium tracking-[0.24em] uppercase select-none transition-colors ${
                isPlaying
                  ? "text-accent"
                  : "text-text-secondary group-hover:text-text-primary"
              }`}
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              {isPlaying ? "PLAYING" : "MUSIC"}
            </span>

            {/* Mini equalizer */}
            <EqualizerBars active={isPlaying} compact />
          </button>

          {/* Main Drawer Panel */}
          <div
            id="music-drawer-panel"
            aria-hidden={!isOpen}
            inert={!isOpen}
            className="max-h-[86dvh] overflow-y-auto custom-scrollbar rounded-l-2xl border border-r-0 border-border-subtle bg-foreground/95 backdrop-blur-xl shadow-[0_24px_60px_-15px_rgba(17,19,21,0.2)] dark:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.72)]"
          >
            {/* Top Editorial Bar */}
            <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5 border-b border-border-subtle">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block w-1.5 h-1.5 rounded-full transition-colors ${
                    isPlaying ? "bg-accent animate-pulse" : "bg-text-secondary/40"
                  }`}
                />
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-accent">
                  Soundtrack
                </span>
                <span className="font-mono text-[10px] text-text-secondary">
                  {padIndex(safeIndex)} / {padIndex(playlist.length - 1)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup panel musik"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-text-secondary hover:text-text-primary hover:bg-thirdary transition-colors cursor-pointer"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  className="w-4 h-4"
                  aria-hidden="true"
                >
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </button>
            </div>

            {/* Now Playing Card */}
            <div className="px-4 pt-4 pb-3.5">
              <div className="flex items-center gap-3.5">
                {/* Editorial Vinyl Disc Emblem */}
                <div className="relative shrink-0 w-14 h-14 rounded-full bg-dark-band-bg border border-border-strong flex items-center justify-center shadow-inner overflow-hidden">
                  <div
                    className="w-full h-full rounded-full flex items-center justify-center music-disc-spin"
                    style={{
                      animationPlayState: isPlaying ? "running" : "paused",
                    }}
                  >
                    {/* Subtle vinyl grooves */}
                    <div className="absolute inset-1.5 rounded-full border border-white/10" />
                    <div className="absolute inset-3 rounded-full border border-white/10" />
                    {/* Highlight streak to make rotation perceptible */}
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-3 rounded-full bg-white/15 blur-[1px]" />
                    {/* Center Teal label */}
                    <div className="relative z-10 w-5 h-5 rounded-full bg-accent flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-dark-band-bg" />
                    </div>
                  </div>
                </div>

                {/* Track Title & Artist */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    {currentTrack.tag && (
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] px-1.5 py-0.5 rounded bg-accent-soft text-accent">
                        {currentTrack.tag}
                      </span>
                    )}
                    {isLoading && (
                      <span className="font-mono text-[9.5px] uppercase tracking-wider text-text-secondary">
                        Loading...
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-semibold uppercase tracking-tight text-text-primary leading-tight truncate">
                    {currentTrack.title}
                  </h3>
                  <p className="text-xs text-text-secondary truncate mt-0.5">
                    {currentTrack.artist}
                  </p>
                </div>
              </div>

              {/* Scrubber Bar */}
              <div className="mt-4">
                <div className="relative h-5 flex items-center">
                  <div className="w-full h-1.5 rounded-full bg-thirdary overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-[width] duration-150"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={duration > 0 ? duration : 0}
                    step={0.1}
                    value={Math.min(currentTime, duration || 0)}
                    onChange={handleSeek}
                    disabled={duration <= 0}
                    aria-label="Geser durasi lagu"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                </div>
                <div className="flex items-center justify-between font-mono text-[10px] text-text-secondary -mt-0.5">
                  <span>{formatTime(currentTime)}</span>
                  <span>{duration > 0 ? formatTime(duration) : currentTrack.duration ?? "--:--"}</span>
                </div>
              </div>

              {/* Transport Controls */}
              <div className="mt-3 flex items-center justify-between">
                {/* Repeat toggle */}
                <button
                  type="button"
                  onClick={() => setRepeatOne((prev) => !prev)}
                  aria-label={repeatOne ? "Matikan ulangi satu lagu" : "Ulangi satu lagu"}
                  aria-pressed={repeatOne}
                  title={repeatOne ? "Repeat One: ON" : "Repeat Playlist"}
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors cursor-pointer ${
                    repeatOne
                      ? "bg-accent-soft text-accent"
                      : "text-text-secondary hover:text-text-primary hover:bg-thirdary"
                  }`}
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                    aria-hidden="true"
                  >
                    <path d="M14 3l2.5 2.5L14 8" />
                    <path d="M3.5 9.5v-1A3 3 0 0 1 6.5 5.5h10" />
                    <path d="M6 17l-2.5-2.5L6 12" />
                    <path d="M16.5 10.5v1a3 3 0 0 1-3 3h-10" />
                    {repeatOne && <circle cx="10" cy="10" r="1.2" fill="currentColor" stroke="none" />}
                  </svg>
                </button>

                {/* Prev / Play-Pause / Next */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Lagu sebelumnya"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full text-text-primary hover:bg-thirdary transition-colors cursor-pointer"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                      <path d="M4.75 4.5a.75.75 0 0 1 .75.75v9.5a.75.75 0 0 1-1.5 0v-9.5a.75.75 0 0 1 .75-.75ZM15.5 5.3a.8.8 0 0 0-1.24-.67l-7.2 4.7a.8.8 0 0 0 0 1.34l7.2 4.7a.8.8 0 0 0 1.24-.67V5.3Z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={isPlaying ? "Jeda lagu" : "Putar lagu"}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-text-primary text-background hover:bg-accent hover:text-accent-foreground transition-colors shadow-sm cursor-pointer"
                  >
                    {isPlaying ? (
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                        <rect x="5" y="4" width="3.5" height="12" rx="1" />
                        <rect x="11.5" y="4" width="3.5" height="12" rx="1" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 translate-x-[1px]" aria-hidden="true">
                        <path d="M5.5 4.2a.9.9 0 0 1 1.38-.76l8.9 5.8a.9.9 0 0 1 0 1.52l-8.9 5.8a.9.9 0 0 1-1.38-.76V4.2Z" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Lagu berikutnya"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full text-text-primary hover:bg-thirdary transition-colors cursor-pointer"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                      <path d="M15.25 4.5a.75.75 0 0 0-.75.75v9.5a.75.75 0 0 0 1.5 0v-9.5a.75.75 0 0 0-.75-.75ZM4.5 5.3a.8.8 0 0 1 1.24-.67l7.2 4.7a.8.8 0 0 1 0 1.34l-7.2 4.7a.8.8 0 0 1-1.24-.67V5.3Z" />
                    </svg>
                  </button>
                </div>

                {/* Mute toggle */}
                <button
                  type="button"
                  onClick={() => setIsMuted((prev) => !prev)}
                  aria-label={isMuted || volume === 0 ? "Nyalakan suara" : "Bisukan suara"}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full text-text-secondary hover:text-text-primary hover:bg-thirdary transition-colors cursor-pointer"
                >
                  {isMuted || volume === 0 ? (
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                      aria-hidden="true"
                    >
                      <path d="M9.5 5.25L5.75 8.25H3.25v3.5h2.5l3.75 3V5.25z" />
                      <path d="M13.5 8l3.5 4M17 8l-3.5 4" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                      aria-hidden="true"
                    >
                      <path d="M9.5 5.25L5.75 8.25H3.25v3.5h2.5l3.75 3V5.25z" />
                      <path d="M13 7.5a3.5 3.5 0 0 1 0 5" />
                      <path d="M15.2 5.5a6.5 6.5 0 0 1 0 9" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Volume Slider */}
              <div className="mt-2.5 flex items-center gap-2.5">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-text-secondary">
                  Vol
                </span>
                <div className="relative flex-1 h-4 flex items-center">
                  <div className="w-full h-1 rounded-full bg-thirdary overflow-hidden">
                    <div
                      className="h-full bg-text-primary/70 rounded-full"
                      style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    aria-label="Atur volume"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                <span className="font-mono text-[10px] text-text-secondary w-7 text-right tabular-nums">
                  {Math.round((isMuted ? 0 : volume) * 100)}%
                </span>
              </div>

              {/* Graceful Missing-File Notice */}
              {audioError && (
                <div
                  role="status"
                  className="mt-3 rounded-lg border border-border-subtle bg-thirdary/80 px-3 py-2 text-[11px] leading-relaxed text-text-secondary"
                >
                  {audioError}
                </div>
              )}
            </div>

            {/* Playlist Queue */}
            <div className="border-t border-border-subtle bg-background/50">
              <div className="px-4 py-2 flex items-center justify-between">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-text-secondary">
                  Playlist
                </span>
                <span className="font-mono text-[9.5px] text-text-secondary">
                  {playlist.length} Tracks
                </span>
              </div>

              <ul className="max-h-[212px] overflow-y-auto custom-scrollbar divide-y divide-border-subtle/70">
                {playlist.map((track, idx) => {
                  const isActive = idx === safeIndex
                  return (
                    <li key={track.id}>
                      <button
                        type="button"
                        onClick={() => selectTrack(idx, true)}
                        className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                          isActive
                            ? "bg-accent-soft/70 text-text-primary"
                            : "hover:bg-thirdary/60 text-text-secondary hover:text-text-primary"
                        }`}
                      >
                        <span className="w-5 shrink-0 flex items-center justify-center font-mono text-[10px]">
                          {isActive && isPlaying ? (
                            <EqualizerBars active compact />
                          ) : (
                            <span className={isActive ? "text-accent font-semibold" : ""}>
                              {padIndex(idx)}
                            </span>
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-medium truncate ${
                              isActive ? "text-text-primary" : ""
                            }`}
                          >
                            {track.title}
                          </p>
                          <p className="text-[11px] text-text-secondary truncate">
                            {track.artist}
                          </p>
                        </div>

                        {(track.duration || track.tag) && (
                          <span className="shrink-0 font-mono text-[10px] text-text-secondary/80 tabular-nums">
                            {track.duration ?? track.tag}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </motion.aside>
      </div>
    </>
  )
}


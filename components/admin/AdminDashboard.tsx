"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import type { SectionKey, SiteContent } from "@/lib/site-content"
import {
  AboutEditor,
  ContactEditor,
  ExperienceEditor,
  GitHubEditor,
  HeroEditor,
  MusicEditor,
  PlaygroundEditor,
  ProjectsEditor,
  SkillsEditor,
} from "./SectionEditors"

interface AdminDashboardProps {
  initialConfigured: boolean
  initialAuthenticated: boolean
  initialContent: SiteContent | null
  initialUpdatedAt: Partial<Record<SectionKey, number>>
}

const SECTION_META: { key: SectionKey; code: string; label: string; desc: string }[] = [
  { key: "hero", code: "01", label: "Hero", desc: "Headline utama, bio singkat, stats & potret PNG" },
  { key: "about", code: "02", label: "About", desc: "Statement dark band, metrik count-up & Core Focus" },
  { key: "experience", code: "03", label: "Experience", desc: "Riwayat kerja, organisasi & galeri foto" },
  { key: "skills", code: "04", label: "Skills & Tools", desc: "Domain keahlian & spesifikasi teknologi" },
  { key: "projects", code: "05", label: "Projects", desc: "Flagship project, case studies & link demo" },
  { key: "github", code: "06", label: "GitHub", desc: "Sinkronisasi username grafik kontribusi live" },
  { key: "playground", code: "07", label: "Playground", desc: "Visibilitas & pengantar mini-game Byte Runner" },
  { key: "contact", code: "08", label: "Contact", desc: "Kanal kontak, email utama & koordinat peta" },
  { key: "music", code: "09", label: "Music Playlist", desc: "Slide pemutar lagu & unggah file MP3" },
]

interface ToastState {
  kind: "success" | "error"
  text: string
}

export default function AdminDashboard({
  initialConfigured,
  initialAuthenticated,
  initialContent,
  initialUpdatedAt,
}: AdminDashboardProps) {
  const [configured] = useState(initialConfigured)
  const [authenticated, setAuthenticated] = useState(initialAuthenticated)
  const [content, setContent] = useState<SiteContent | null>(initialContent)
  const [savedContent, setSavedContent] = useState<SiteContent | null>(initialContent)
  const [updatedAt, setUpdatedAt] = useState<Partial<Record<SectionKey, number>>>(initialUpdatedAt)

  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [loggingIn, setLoggingIn] = useState(false)

  const [activeSection, setActiveSection] = useState<SectionKey>("hero")
  const [saving, setSaving] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)

  const isSectionDirty = useCallback(
    (key: SectionKey): boolean => {
      if (!content || !savedContent) return false
      return JSON.stringify(content[key]) !== JSON.stringify(savedContent[key])
    },
    [content, savedContent],
  )

  const isCurrentDirty = isSectionDirty(activeSection)

  const showToast = useCallback((kind: "success" | "error", text: string) => {
    setToast({ kind, text })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4200)
    return () => clearTimeout(timer)
  }, [toast])

  const loadContent = async () => {
    const res = await fetch("/api/admin/content", { cache: "no-store" })
    if (!res.ok) return false
    const data: {
      success?: boolean
      content?: SiteContent
      updatedAt?: Partial<Record<SectionKey, number>>
    } = await res.json()
    if (data.success && data.content) {
      setContent(data.content)
      setSavedContent(data.content)
      setUpdatedAt(data.updatedAt ?? {})
      return true
    }
    return false
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password.trim() || loggingIn) return

    setLoggingIn(true)
    setAuthError(null)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      const data: { success?: boolean; message?: string } = await res.json()
      if (!res.ok || !data.success) {
        setAuthError(data.message || "Login gagal.")
        return
      }
      setPassword("")
      const loaded = await loadContent()
      if (loaded) {
        setAuthenticated(true)
      }
    } catch {
      setAuthError("Gagal terhubung ke server.")
    } finally {
      setLoggingIn(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" })
    } finally {
      setAuthenticated(false)
      setContent(null)
      setSavedContent(null)
    }
  }

  const updateSection = <K extends SectionKey>(key: K, nextValue: SiteContent[K]) => {
    setContent((prev) => (prev ? { ...prev, [key]: nextValue } : prev))
    setConfirmReset(false)
  }

  const handleSave = useCallback(async () => {
    if (!content || saving || !isCurrentDirty) return
    setSaving(true)
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: activeSection,
          data: content[activeSection],
        }),
      })
      const data: {
        success?: boolean
        message?: string
        updatedAt?: number
      } = await res.json()

      if (!res.ok || !data.success) {
        if (res.status === 401) {
          setAuthenticated(false)
          return
        }
        showToast("error", data.message || "Gagal menyimpan perubahan.")
        return
      }

      if (typeof data.updatedAt === "number") {
        setUpdatedAt((prev) => ({ ...prev, [activeSection]: data.updatedAt }))
      }
      setSavedContent((prev) =>
        prev ? { ...prev, [activeSection]: content[activeSection] } : content,
      )
      showToast("success", "Perubahan disimpan & langsung aktif di website.")
    } catch {
      showToast("error", "Gagal menghubungi server saat menyimpan.")
    } finally {
      setSaving(false)
    }
  }, [activeSection, content, isCurrentDirty, saving, showToast])

  const handleResetSection = async () => {
    if (!confirmReset) {
      setConfirmReset(true)
      return
    }
    setConfirmReset(false)
    setSaving(true)
    try {
      const res = await fetch("/api/admin/content/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: activeSection }),
      })
      const data: {
        success?: boolean
        content?: SiteContent
        updatedAt?: Partial<Record<SectionKey, number>>
        message?: string
      } = await res.json()

      if (!res.ok || !data.success || !data.content) {
        showToast("error", data.message || "Gagal mereset section.")
        return
      }
      setContent(data.content)
      setSavedContent(data.content)
      setUpdatedAt(data.updatedAt ?? {})
      showToast("success", "Section dikembalikan ke pengaturan default.")
    } catch {
      showToast("error", "Gagal mereset section.")
    } finally {
      setSaving(false)
    }
  }

  // Keyboard shortcut: Ctrl+S / Cmd+S to save active section
  useEffect(() => {
    if (!authenticated) return
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [authenticated, handleSave])

  // Login Gate
  if (!authenticated || !content) {
    return (
      <div className="min-h-dvh bg-background text-text-primary flex flex-col justify-between p-5 sm:p-8">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
          <span className="font-display text-xl font-bold uppercase tracking-[0.04em]">
            AHMAD RIZKI <span className="text-accent">/ ADMIN</span>
          </span>
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-[0.14em] text-text-secondary hover:text-accent transition-colors"
          >
            &larr; Portfolio
          </Link>
        </div>

        <div className="my-auto py-12 flex items-center justify-center">
          <div className="w-full max-w-md rounded-xl bg-foreground border border-border-strong/60 p-6 sm:p-8 shadow-xl">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-accent block mb-2">
              Studio CMS
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-none text-text-primary mb-2">
              ADMIN LOGIN
            </h1>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-6">
              Masuk untuk mengatur konten Hero, About, Experience, Skills, Projects, GitHub, Playground, Contact, dan Playlist Musik.
            </p>

            {!configured && (
              <div className="mb-5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-text-primary leading-relaxed">
                <p className="font-mono text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold mb-1">
                  Setup Diperlukan
                </p>
                Variabel <code className="font-mono bg-background px-1.5 py-0.5 rounded">ADMIN_PASSWORD</code> belum diatur di file <code className="font-mono bg-background px-1.5 py-0.5 rounded">.env</code>. Tambahkan lalu restart server.
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-text-secondary">
                  Admin Password
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password admin..."
                    autoFocus
                    disabled={!configured || loggingIn}
                    className="w-full min-h-[44px] rounded-lg bg-background border border-border-subtle focus:border-accent px-3.5 pr-16 text-base sm:text-sm text-text-primary focus:outline-none transition-colors disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-text-secondary hover:text-text-primary"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>

              {authError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-400"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={!configured || !password.trim() || loggingIn}
                className="cursor-pointer w-full min-h-[44px] rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white font-mono text-xs uppercase tracking-[0.16em] font-semibold transition-colors disabled:opacity-40"
              >
                {loggingIn ? "Memverifikasi..." : "Masuk ke Studio"}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center font-mono text-[10.5px] text-text-secondary">
          Protected by HttpOnly HMAC Session · SQLite Content Store
        </p>
      </div>
    )
  }

  const currentMeta = SECTION_META.find((s) => s.key === activeSection) ?? SECTION_META[0]
  const lastSavedTs = updatedAt[activeSection]

  return (
    <div className="min-h-dvh bg-background text-text-primary flex flex-col">
      {/* Sticky Studio Top Bar */}
      <header className="sticky top-0 z-40 bg-background/92 backdrop-blur-md border-b border-border-subtle">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.04em] shrink-0">
              RYHAR <span className="text-accent">STUDIO</span>
            </span>
            <span className="hidden sm:inline text-border-strong">/</span>
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.14em] text-text-secondary truncate">
              {currentMeta.code} {currentMeta.label}
            </span>
            {isCurrentDirty && (
              <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                Unsaved
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-border-subtle hover:border-text-primary font-mono text-[11px] uppercase tracking-[0.1em] text-text-secondary hover:text-text-primary transition-colors"
            >
              <span>Live Site</span>
              <span aria-hidden="true">↗</span>
            </Link>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !isCurrentDirty}
              className="cursor-pointer min-h-[38px] px-4 rounded-lg bg-accent hover:bg-accent-hover text-white font-mono text-[11px] uppercase tracking-[0.12em] font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-thirdary disabled:text-text-secondary disabled:hover:bg-thirdary"
            >
              {saving ? "Saving..." : "Save Section"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer min-h-[38px] px-3 rounded-lg border border-border-subtle hover:border-rose-500/60 hover:text-rose-500 font-mono text-[11px] uppercase tracking-[0.1em] text-text-secondary transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            role="status"
            className={`rounded-xl px-4 py-3 shadow-2xl border text-xs font-medium flex items-center gap-2.5 ${
              toast.kind === "success"
                ? "bg-[#111315] text-[#f4f4f1] border-accent/50"
                : "bg-rose-950 text-rose-100 border-rose-500/50"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                toast.kind === "success" ? "bg-accent" : "bg-rose-400"
              }`}
              aria-hidden="true"
            />
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* Main Studio Body */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Mobile & Tablet Horizontal Section Tabs */}
        <nav
          aria-label="Sections"
          className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
        >
          {SECTION_META.map((sec) => {
            const isActive = activeSection === sec.key
            const isDirty = isSectionDirty(sec.key)
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => {
                  setActiveSection(sec.key)
                  setConfirmReset(false)
                }}
                className={`cursor-pointer shrink-0 min-h-[40px] px-3.5 rounded-lg font-mono text-[11px] uppercase tracking-[0.1em] inline-flex items-center gap-2 border transition-colors ${
                  isActive
                    ? "bg-text-primary text-background border-transparent font-semibold"
                    : "bg-foreground border-border-subtle text-text-secondary hover:text-text-primary"
                }`}
              >
                <span className="opacity-65">{sec.code}</span>
                <span>{sec.label}</span>
                {isDirty && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
              </button>
            )
          })}
        </nav>

        {/* Desktop Left Navigation Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-24 rounded-xl bg-foreground border border-border-subtle overflow-hidden">
            <div className="px-4 py-3 border-b border-border-subtle bg-background/60">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-secondary">
                Portfolio Sections
              </span>
            </div>
            <nav aria-label="Portfolio sections" className="divide-y divide-border-subtle/70">
              {SECTION_META.map((sec) => {
                const isActive = activeSection === sec.key
                const isDirty = isSectionDirty(sec.key)
                return (
                  <button
                    key={sec.key}
                    type="button"
                    onClick={() => {
                      setActiveSection(sec.key)
                      setConfirmReset(false)
                    }}
                    className={`relative cursor-pointer w-full px-4 py-3 text-left flex items-center justify-between gap-2 transition-colors ${
                      isActive
                        ? "bg-accent-soft/70 text-text-primary font-semibold"
                        : "text-text-secondary hover:bg-background/70 hover:text-text-primary"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-0 bottom-0 w-[2.5px] bg-accent" aria-hidden="true" />
                    )}
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          isActive ? "text-accent" : "opacity-60"
                        }`}
                      >
                        {sec.code}
                      </span>
                      <span className="text-xs truncate">{sec.label}</span>
                    </span>
                    {isDirty && (
                      <span
                        title="Belum disimpan"
                        className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"
                      />
                    )}
                  </button>
                )
              })}
            </nav>
            <div className="px-4 py-3 border-t border-border-subtle bg-background/50 font-mono text-[10px] text-text-secondary">
              Tip: Tekan <kbd className="px-1 py-0.5 rounded bg-foreground border border-border-subtle">Ctrl+S</kbd> untuk menyimpan cepat.
            </div>
          </div>
        </aside>

        {/* Active Section Editor Canvas */}
        <main className="flex-1 min-w-0 space-y-6 pb-16">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-border-subtle">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent block mb-1">
                Section {currentMeta.code}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-none text-text-primary">
                {currentMeta.label}
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1.5">{currentMeta.desc}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {lastSavedTs && (
                <span className="font-mono text-[10px] text-text-secondary">
                  Last saved:{" "}
                  {new Date(lastSavedTs).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={handleResetSection}
                className={`cursor-pointer min-h-[38px] px-3.5 rounded-lg border font-mono text-[10.5px] uppercase tracking-[0.12em] transition-colors ${
                  confirmReset
                    ? "border-rose-500 bg-rose-500 text-white font-semibold"
                    : "border-border-subtle hover:border-rose-500/60 text-text-secondary hover:text-rose-500"
                }`}
              >
                {confirmReset ? "Klik lagi untuk Reset" : "Reset Default"}
              </button>
            </div>
          </div>

          {activeSection === "hero" && (
            <HeroEditor
              data={content.hero}
              onChange={(v) => updateSection("hero", v)}
              onNotifyError={(m) => showToast("error", m)}
            />
          )}
          {activeSection === "about" && (
            <AboutEditor
              data={content.about}
              onChange={(v) => updateSection("about", v)}
            />
          )}
          {activeSection === "experience" && (
            <ExperienceEditor
              data={content.experience}
              onChange={(v) => updateSection("experience", v)}
              onNotifyError={(m) => showToast("error", m)}
            />
          )}
          {activeSection === "skills" && (
            <SkillsEditor
              data={content.skills}
              onChange={(v) => updateSection("skills", v)}
            />
          )}
          {activeSection === "projects" && (
            <ProjectsEditor
              data={content.projects}
              onChange={(v) => updateSection("projects", v)}
              onNotifyError={(m) => showToast("error", m)}
            />
          )}
          {activeSection === "github" && (
            <GitHubEditor
              data={content.github}
              onChange={(v) => updateSection("github", v)}
            />
          )}
          {activeSection === "playground" && (
            <PlaygroundEditor
              data={content.playground}
              onChange={(v) => updateSection("playground", v)}
            />
          )}
          {activeSection === "contact" && (
            <ContactEditor
              data={content.contact}
              onChange={(v) => updateSection("contact", v)}
            />
          )}
          {activeSection === "music" && (
            <MusicEditor
              data={content.music}
              onChange={(v) => updateSection("music", v)}
              onNotifyError={(m) => showToast("error", m)}
            />
          )}
        </main>
      </div>
    </div>
  )
}


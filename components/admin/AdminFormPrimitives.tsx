"use client"

import { useRef, useState, type ReactNode } from "react"

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-text-secondary font-medium">
          {label}
        </span>
        {hint && (
          <span className="font-mono text-[10px] text-text-secondary/70 truncate">
            {hint}
          </span>
        )}
      </div>
      {children}
    </label>
  )
}

export const INPUT_CLASS =
  "w-full min-h-[42px] rounded-lg bg-background border border-border-subtle focus:border-accent px-3.5 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none transition-colors"

export const TEXTAREA_CLASS =
  "w-full rounded-lg bg-background border border-border-subtle focus:border-accent px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none transition-colors leading-relaxed resize-y"

export function SectionGroup({
  title,
  description,
  action,
  children,
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="rounded-xl bg-foreground border border-border-subtle overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-border-subtle bg-background/50">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-bold uppercase tracking-tight text-text-primary">
            {title}
          </h3>
          {description && (
            <p className="text-xs text-text-secondary mt-0.5">{description}</p>
          )}
        </div>
        {action}
      </div>
      <div className="p-4 sm:p-6 space-y-5">{children}</div>
    </div>
  )
}

export function UploadButton({
  kind,
  onUploaded,
  onError,
  label = "Upload",
}: {
  kind: "image" | "audio" | "file"
  onUploaded: (url: string) => void
  onError: (msg: string) => void
  label?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const acceptValue =
    kind === "audio"
      ? ".mp3,.wav,.ogg,.m4a,audio/*"
      : kind === "file"
        ? ".pdf,application/pdf"
        : ".jpg,.jpeg,.png,.webp,.svg,image/*"

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("kind", kind)

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      })
      const data: { success?: boolean; url?: string; message?: string } = await res.json()
      if (!res.ok || !data.success || !data.url) {
        onError(data.message || "Gagal mengunggah file.")
        return
      }
      onUploaded(data.url)
    } catch {
      onError("Gagal mengunggah file ke server.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={acceptValue}
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer shrink-0 min-h-[42px] px-3.5 rounded-lg border border-border-strong/70 hover:border-accent hover:text-accent bg-background font-mono text-[11px] uppercase tracking-[0.12em] font-semibold text-text-primary transition-colors disabled:opacity-50"
      >
        {uploading ? "Uploading..." : label}
      </button>
    </>
  )
}

export function ItemToolbar({
  index,
  total,
  title,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  index: number
  total: number
  title: string
  onMoveUp: () => void
  onMoveDown: () => void
  onRemove: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-border-subtle">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="font-mono text-[11px] font-semibold text-accent tabular-nums">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="text-sm font-semibold text-text-primary truncate">{title}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={index === 0}
          onClick={onMoveUp}
          aria-label="Pindah ke atas"
          className="cursor-pointer w-8 h-8 rounded-lg border border-border-subtle hover:border-text-primary text-xs text-text-secondary hover:text-text-primary disabled:opacity-30 transition-colors"
        >
          &uarr;
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={onMoveDown}
          aria-label="Pindah ke bawah"
          className="cursor-pointer w-8 h-8 rounded-lg border border-border-subtle hover:border-text-primary text-xs text-text-secondary hover:text-text-primary disabled:opacity-30 transition-colors"
        >
          &darr;
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Hapus item"
          className="cursor-pointer px-2.5 h-8 rounded-lg border border-rose-500/30 hover:bg-rose-500 hover:text-white text-rose-500 font-mono text-[10px] uppercase tracking-wider transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export function moveArrayItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr
  const copy = [...arr]
  const [moved] = copy.splice(from, 1)
  copy.splice(to, 0, moved)
  return copy
}

export function parseCsv(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
}

export function parseLines(raw: string): string[] {
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
}


"use client"
import { useState } from "react"

interface CopyableDetailProps {
  label: string
  value: string
  href?: string
  darkBand?: boolean
}

export default function CopyableDetail({ label, value, href, darkBand = false }: CopyableDetailProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0 flex flex-col">
        <span
          className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
            darkBand ? "text-dark-band-muted" : "text-text-secondary"
          }`}
        >
          {label}
        </span>
        {href ? (
          <a
            href={href}
            className={`text-sm font-medium truncate hover:underline underline-offset-4 ${
              darkBand ? "text-dark-band-text" : "text-text-primary"
            }`}
          >
            {value}
          </a>
        ) : (
          <span className={`text-sm font-medium truncate ${darkBand ? "text-dark-band-text" : "text-text-primary"}`}>
            {value}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy ${label}`}
        className={`cursor-pointer shrink-0 min-h-[36px] min-w-[58px] px-3 py-1.5 rounded-lg font-mono text-[10px] uppercase tracking-[0.14em] border transition-colors ${
          darkBand
            ? "border-dark-band-border text-dark-band-muted hover:text-dark-band-text hover:border-dark-band-text/40"
            : "border-border-subtle text-text-secondary hover:text-text-primary hover:border-text-primary/40"
        }`}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  )
}

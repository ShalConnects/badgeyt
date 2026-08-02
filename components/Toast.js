'use client'

import { useEffect } from 'react'

/**
 * Minimal fixed toast — no external toast library.
 * @param {{ open: boolean, message?: string, tone?: 'success' | 'error' | 'info', onClose: () => void, ms?: number }} props
 */
export default function Toast({ open, message, tone = 'success', onClose, ms = 4000 }) {
  useEffect(() => {
    if (!open || !message) return
    const t = setTimeout(onClose, ms)
    return () => clearTimeout(t)
  }, [open, message, ms, onClose])

  if (!open || !message) return null

  const toneClass =
    tone === 'error'
      ? 'border-red-200 bg-red-50 text-red-800'
      : tone === 'info'
        ? 'border-border bg-background text-foreground'
        : 'border-emerald-200 bg-emerald-50 text-emerald-900'

  return (
    <div
      role="status"
      className={`fixed top-4 right-4 z-[60] max-w-sm rounded-lg border px-4 py-3 text-sm shadow-lg ${toneClass}`}
    >
      <div className="flex items-start gap-3">
        <p className="flex-1">{message}</p>
        <button
          type="button"
          className="shrink-0 text-current/60 hover:text-current"
          onClick={onClose}
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
    </div>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Modal from '@/components/Modal'
import BetterIcon from '@/components/BetterIcon'
import { BADGE_FONTS, fontStack } from '@/libs/badges'

const inputClass =
  'w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'
const chipClass =
  'inline-flex h-7 items-center justify-center rounded-md border px-2.5 text-xs font-medium leading-none transition-colors'
const chipOn = (on) =>
  `${chipClass} ${on ? 'border-primary bg-primary/10 text-foreground' : 'border-border bg-background hover:bg-muted'}`
const outlineClass =
  'inline-flex items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50'

const TEXT_FIELDS = [
  { key: 'number', label: 'Number', font: 'number' },
  { key: 'unit', label: 'Unit (MILLION → M)', font: null },
  { key: 'bottomText', label: 'Label pill (empty = number only)', font: 'bottom' },
]

const MENU_MAX_H = 240
const MENU_GAP = 6

function FontSelect({ label, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [menuStyle, setMenuStyle] = useState(null)
  const rootRef = useRef(null)
  const menuRef = useRef(null)
  const current = BADGE_FONTS.find((x) => x.id === value) || BADGE_FONTS[0]

  useEffect(() => {
    if (!open || !rootRef.current) return

    function place() {
      const rect = rootRef.current.getBoundingClientRect()
      const below = window.innerHeight - rect.bottom - MENU_GAP
      const above = rect.top - MENU_GAP
      const placeUp = below < MENU_MAX_H && above > below
      setMenuStyle(
        placeUp
          ? {
              position: 'fixed',
              left: rect.left,
              width: rect.width,
              bottom: window.innerHeight - rect.top + MENU_GAP,
              maxHeight: Math.min(MENU_MAX_H, Math.max(120, above)),
            }
          : {
              position: 'fixed',
              left: rect.left,
              width: rect.width,
              top: rect.bottom + MENU_GAP,
              maxHeight: Math.min(MENU_MAX_H, Math.max(120, below)),
            }
      )
    }

    place()
    function onDoc(e) {
      if (rootRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return
      setOpen(false)
    }
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    document.addEventListener('mousedown', onDoc)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      document.removeEventListener('mousedown', onDoc)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className={`${chipClass} h-9 w-full justify-between gap-2 border-border bg-background px-3 hover:bg-muted ${
          open ? 'border-primary ring-2 ring-primary/20' : ''
        }`}
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="truncate" style={{ fontFamily: fontStack(current.id) }}>
          {current.label}
        </span>
        <BetterIcon
          name="chevron-down"
          className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden
        />
      </button>
      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            className="z-[60] overflow-y-auto rounded-md border border-border bg-card p-1 shadow-md"
            style={menuStyle}
          >
            {BADGE_FONTS.map((opt) => {
              const on = opt.id === value
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="option"
                  aria-selected={on}
                  className={`flex w-full items-center rounded-sm px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    on ? 'bg-primary/10 text-foreground' : 'text-foreground hover:bg-muted'
                  }`}
                  style={{ fontFamily: fontStack(opt.id) }}
                  onClick={() => {
                    onChange(opt.id)
                    setOpen(false)
                  }}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>,
          document.body
        )}
    </div>
  )
}

export default function TextFontModal({
  open,
  onClose,
  parts,
  badgeSrc,
  fontId,
  fieldFonts,
  textOverride,
  onFontAll,
  onPatchText,
  onFieldFont,
  onResetText,
}) {
  const summary = parts
    ? [parts.number, parts.unit, parts.bottomText].filter(Boolean).join(' · ')
    : ''

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title="Text & font"
      className="max-w-3xl max-h-[90vh]"
    >
      <div className="grid gap-6 md:grid-cols-[minmax(0,220px)_1fr]">
        <div className="flex flex-col items-center justify-center rounded-md border border-border bg-secondary px-4 py-6">
          {badgeSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={badgeSrc} alt="" className="w-full max-w-[200px] h-auto drop-shadow-sm" />
          ) : (
            <div className="aspect-square w-full max-w-[200px] rounded-md bg-muted" />
          )}
          {summary && (
            <p className="mt-4 text-center text-xs text-muted-foreground">{summary}</p>
          )}
          {(textOverride || Object.keys(fieldFonts || {}).length > 0) && (
            <p className="mt-1 text-center text-[10px] font-medium uppercase tracking-wide text-primary">
              Customized
            </p>
          )}
        </div>

        <div className="space-y-4 min-w-0">
          <div>
            <label className="text-sm font-medium">Font (all lines)</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {BADGE_FONTS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={chipOn(fontId === f.id)}
                  style={{ fontFamily: fontStack(f.id) }}
                  onClick={() => onFontAll(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-medium">Text</label>
              {textOverride && (
                <button
                  type="button"
                  className={`${outlineClass} h-7 px-2.5 text-xs`}
                  onClick={onResetText}
                >
                  Reset to views
                </button>
              )}
            </div>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TEXT_FIELDS.map((f) => (
                <label key={f.key} className="block space-y-1.5">
                  <span className="text-xs text-muted-foreground">{f.label}</span>
                  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-stretch">
                    <input
                      className={`${inputClass} min-w-0 flex-1 sm:py-2`}
                      value={parts?.[f.key] ?? ''}
                      disabled={!parts}
                      onChange={(e) => onPatchText(f.key, e.target.value)}
                    />
                    {f.font && (
                      <div className="sm:w-36 shrink-0">
                        <FontSelect
                          label={`${f.label} font`}
                          value={fieldFonts?.[f.font] || fontId}
                          onChange={(id) => onFieldFont(f.font, id)}
                        />
                      </div>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button type="button" className="btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}

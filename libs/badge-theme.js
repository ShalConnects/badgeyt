/** Thumbnail → badge color theme (shared client/server logic). */

export const DEFAULT_THEME = {
  fill: '#1e3a8a',
  ring: '#FBBF24',
  ribbon: '#DC2626',
  ink: '#FFFFFF',
  mute: '#94A3B8',
  panel: '#0f172a',
  stroke: '#F8FAFC',
}

/** One theme per milestone level (colour mode "Tier"). */
export const TIER_THEMES = {
  10: { ring: '#E8A06A', ribbon: '#7C3F1D', fill: '#3A2012' },
  '100K': { ring: '#38BDF8', ribbon: '#0B4F8F', fill: '#082F49' },
  '500K': { ring: '#34D399', ribbon: '#065F46', fill: '#052E22' },
  '1M': { ring: '#FFC21A', ribbon: '#E11D2E', fill: '#3B1F00' },
  '10M': { ring: '#E879F9', ribbon: '#9D174D', fill: '#2E0A3F' },
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'

function plainNumber(s) {
  return Number(String(s || '').replace(/[০-৯]/g, (d) => BN_DIGITS.indexOf(d)).replace(/[^0-9.]/g, '')) || 0
}

/** Tier key from view count. */
export function tierKey(views) {
  const v = Number(views) || 0
  if (v >= 10_000_000) return '10M'
  if (v >= 1_000_000) return '1M'
  if (v >= 500_000) return '500K'
  if (v >= 100_000) return '100K'
  return 10
}

/** Tier key from badge copy ({ number, unit }) so it works with edited text and Bangla. */
export function tierKeyFromParts(parts) {
  const { number, unit: rawUnit } = parts || {}
  const n = plainNumber(number)
  const unit = String(rawUnit || '')
  if (/MILLION|মিলিয়ন/i.test(unit)) return n >= 10 ? '10M' : '1M'
  if (/K$/i.test(String(number || '')) || /হাজার|THOUSAND/i.test(unit)) {
    return n >= 500 ? '500K' : '100K'
  }
  if (/M$/i.test(String(number || ''))) return n >= 10 ? '10M' : '1M'
  return n >= 100 ? '100K' : 10
}

export function tierTheme(parts) {
  return { ...DEFAULT_THEME, ...TIER_THEMES[tierKeyFromParts(parts)] }
}

/** Match (from thumbnail) · Tier (by milestone) · Signal · Custom. Old saved "classic" maps to Tier. */
export const COLOR_MODES = [
  { id: 'match', label: 'Match' },
  { id: 'tier', label: 'Tier' },
  {
    id: 'signal',
    label: 'Signal',
    theme: {
      fill: '#18181b',
      ring: '#FF0033',
      ribbon: '#FF0033',
      ink: '#FFFFFF',
      mute: '#A1A1AA',
      panel: '#09090b',
      stroke: '#FAFAFA',
    },
  },
  { id: 'custom', label: 'Custom' },
]

export function normalizeColorMode(mode) {
  return mode === 'classic' ? 'tier' : mode
}

export const SWATCH_KEYS = ['fill', 'ring', 'ribbon']

export function themeForColorMode(modeIn, matched, custom, parts) {
  const mode = normalizeColorMode(modeIn)
  if (mode === 'match') return matched || DEFAULT_THEME
  if (mode === 'tier') return tierTheme(parts)
  if (mode === 'custom') return { ...DEFAULT_THEME, ...(custom || {}) }
  return COLOR_MODES.find((m) => m.id === mode)?.theme || DEFAULT_THEME
}

/**
 * API fields for compose / batch.
 * Match samples each thumb; Tier sends neither flag nor theme data (server picks by milestone copy);
 * Signal/Custom send an explicit theme.
 */
export function colorPayload(modeIn, matched, custom) {
  const mode = normalizeColorMode(modeIn)
  if (mode === 'match') return { matchColors: true }
  if (mode === 'tier') return { matchColors: false }
  return { matchColors: false, theme: themeForColorMode(mode, matched, custom) }
}

function clamp(n, a, b) {
  return Math.min(b, Math.max(a, n))
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('')}`
}

function mix(r, g, b, t, tr, tg, tb) {
  return rgbToHex(r + (tr - r) * t, g + (tg - g) * t, b + (tb - b) * t)
}

function sat(r, g, b) {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  if (max === 0) return 0
  return (max - min) / max
}

/**
 * Derive a readable badge theme from raw RGBA pixels.
 * Prefers saturated hues near corners (where badges usually sit).
 * @param {Uint8Array|Buffer} rgba
 */
export function themeFromPixels(rgba, width, height) {
  let best = null
  let bestScore = -1
  const step = Math.max(1, Math.floor((width * height) / 400))
  const halfW = width / 2
  const halfH = height / 2

  for (let i = 0; i < width * height; i += step) {
    const o = i * 4
    const r = rgba[o]
    const g = rgba[o + 1]
    const b = rgba[o + 2]
    const a = rgba[o + 3]
    if (a < 200) continue
    const mx = Math.max(r, g, b)
    const mn = Math.min(r, g, b)
    if (mx < 40 || mn > 230) continue // skip near-black / near-white
    const s = sat(r, g, b)
    if (s < 0.18) continue
    const x = i % width
    const y = (i / width) | 0
    const corner = 1 - Math.min(Math.min(x, width - 1 - x) / halfW, Math.min(y, height - 1 - y) / halfH)
    const score = (s * 0.65 + (mx / 255) * 0.35) * (0.55 + 0.45 * corner)
    if (score > bestScore) {
      bestScore = score
      best = { r, g, b }
    }
  }

  if (!best) return { ...DEFAULT_THEME }

  const { r, g, b } = best
  const fill = mix(r, g, b, 0.55, 12, 18, 40)
  const ring = mix(r, g, b, 0.25, 255, 220, 80)
  // Keep ribbon punchy — bias toward brand red while picking up thumb warmth
  const ribbon = mix(r, g, b, 0.45, 220, 38, 38)

  return {
    fill,
    ring,
    ribbon,
    ink: '#FFFFFF',
    mute: mix(r, g, b, 0.35, 148, 163, 184),
    panel: mix(r, g, b, 0.75, 10, 10, 14),
    stroke: '#F8FAFC',
  }
}

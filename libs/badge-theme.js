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

/** Fixed palettes + Match (derived) + Custom (user swatches). */
export const COLOR_MODES = [
  { id: 'match', label: 'Match' },
  { id: 'classic', label: 'Classic', theme: DEFAULT_THEME },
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

export const SWATCH_KEYS = ['fill', 'ring', 'ribbon']

export function themeForColorMode(mode, matched, custom) {
  if (mode === 'match') return matched || DEFAULT_THEME
  if (mode === 'custom') return { ...DEFAULT_THEME, ...(custom || {}) }
  return COLOR_MODES.find((m) => m.id === mode)?.theme || DEFAULT_THEME
}

/** API fields for compose / batch — Match samples per thumb; presets/custom send theme. */
export function colorPayload(mode, matched, custom) {
  if (mode === 'match') return { matchColors: true }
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

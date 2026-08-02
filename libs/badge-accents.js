/** Curated achievement accents — SVG marks (preview = Sharp export). No "100" (conflicts with views). */

export const DEFAULT_ACCENT_ID = 'none'

export const BADGE_ACCENTS = [
  { id: 'none', label: 'None' },
  { id: 'star', label: 'Star' },
  { id: 'trophy', label: 'Trophy' },
  { id: 'fire', label: 'Fire' },
  { id: 'crown', label: 'Crown' },
  { id: 'medal', label: 'Medal' },
  { id: 'sparkles', label: 'Sparkles' },
]

export const BADGE_ACCENT_IDS = BADGE_ACCENTS.map((a) => a.id)

/** 24×24 icon bodies; fill/stroke from badge theme. */
const ICONS = {
  star: (f, s) =>
    `<polygon points="12,2 15,9 22,9.5 17,14.5 18.5,22 12,18 5.5,22 7,14.5 2,9.5 9,9" fill="${f}" stroke="${s}" stroke-width="1.2" stroke-linejoin="round"/>`,
  trophy: (f, s) =>
    `<path d="M7 4h10v2c2.2 0 4 1.3 4 3.2S19.2 12 17 12h-1.2c-.5 2-2.2 3.4-3.8 3.8V18h3v2H9v-2h3v-2.2c-1.6-.4-3.3-1.8-3.8-3.8H7C4.8 12 3 10.3 3 9.2S4.8 6 7 6V4z" fill="${f}" stroke="${s}" stroke-width="1" stroke-linejoin="round"/><rect x="9" y="18" width="6" height="2.5" rx="1" fill="${s}"/>`,
  fire: (f, s) =>
    `<path d="M12 2c2 3 1 5 1 7 0 1.2-.6 2-1.5 2.2C14 10 16 8.5 16 12.5 16 16.4 14 20 12 20S8 16.4 8 12.5c0-2.2 1.2-3.8 2.2-5C9.5 9 9 10.2 9 11.5 9 8 10.5 5 12 2z" fill="${f}" stroke="${s}" stroke-width="1" stroke-linejoin="round"/>`,
  crown: (f, s) =>
    `<path d="M3 16l2-9 4 4 3-7 3 7 4-4 2 9H3z" fill="${f}" stroke="${s}" stroke-width="1.2" stroke-linejoin="round"/><rect x="4" y="17" width="16" height="2.5" rx="1" fill="${s}"/>`,
  medal: (f, s) =>
    `<path d="M8 2l4 5 4-5" fill="none" stroke="${s}" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="14" r="7" fill="${f}" stroke="${s}" stroke-width="1.5"/><circle cx="12" cy="14" r="3.5" fill="none" stroke="${s}" stroke-width="1.2"/>`,
  sparkles: (f, s) =>
    `<path d="M7 3l1.2 3.2L11.5 7.5 8.2 8.8 7 12 5.8 8.8 2.5 7.5l3.3-1.3L7 3z" fill="${f}" stroke="${s}" stroke-width="0.8"/><path d="M17 9l1 2.5L20.5 12.5 18 13.5 17 16l-1-2.5L13.5 12.5 16 11.5 17 9z" fill="${f}" stroke="${s}" stroke-width="0.8"/><path d="M14 2l.7 1.6L16.5 4.5 14.7 5.2 14 7l-.7-1.8L11.5 4.5l1.8-.9L14 2z" fill="${f}"/>`,
}

function placement(badgeId) {
  switch (badgeId) {
    case 'tag':
      // Match corner-tag text skew (45°)
      return { x: 198, y: 68, s: 34, rot: 45 }
    case 'big':
      return { x: 190, y: 28, s: 36 }
    case 'bar':
      return { x: 402, y: 48, s: 32 }
    case 'seal':
    default:
      return { x: 150, y: 40, s: 36 }
  }
}

/** SVG fragment to composite onto a badge canvas. */
export function accentMark(accentId, badgeId, theme = {}) {
  if (!accentId || accentId === 'none') return ''
  const draw = ICONS[accentId]
  if (!draw) return ''
  const { x, y, s, rot = 0 } = placement(badgeId)
  const fill = theme.ribbon || '#E8B923'
  const stroke = theme.ring || '#8A6914'
  const turn = rot ? ` rotate(${rot})` : ''
  return `<g transform="translate(${x},${y})${turn} scale(${(s / 24).toFixed(3)}) translate(-12,-12)">${draw(fill, stroke)}</g>`
}

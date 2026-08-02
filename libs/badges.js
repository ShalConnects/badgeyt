/** Flat, thumbnail-readable badge templates (client + server safe). */

import { milestoneParts } from '@/libs/locales'
import { DEFAULT_THEME } from '@/libs/badge-theme'
import {
  fontFacesCss,
  resolveBadgeFontIds,
  resolveBadgeFonts,
} from '@/libs/badge-fonts'
import { accentMark } from '@/libs/badge-accents'

export const THRESHOLDS = [
  { label: '10', value: 10 },
  { label: '100K', value: 100_000 },
  { label: '500K', value: 500_000 },
  { label: '1M', value: 1_000_000 },
  { label: '10M', value: 10_000_000 },
]

export const POSITIONS = ['br', 'bl', 'tr', 'tl']

/** Batch placement: Fixed = preview offset; Auto/Top/Bottom = quietest corner assist. */
export const PLACE_MODES = [
  { id: 'fixed', label: 'Fixed', hint: 'Uses your preview position for every video' },
  { id: 'auto', label: 'Auto', hint: 'Quietest corner on each export' },
  { id: 'bottom', label: 'Bottom', corners: ['br', 'bl'], hint: 'Quietest bottom corner on each export' },
  { id: 'top', label: 'Top', corners: ['tr', 'tl'], hint: 'Quietest top corner on each export' },
]

/** API fields for batch compose — Fixed skips smart place. */
export function placePayload(mode) {
  if (mode === 'fixed') return { smartPlace: false }
  const corners = PLACE_MODES.find((m) => m.id === mode)?.corners
  return corners ? { smartPlace: true, smartCorners: corners } : { smartPlace: true }
}

/** Canvas size used for % placement (matches compose export). */
export const THUMB_W = 1280
export const THUMB_H = 720

/** Max videos per scan / ZIP — single source for API schema + wizard. */
export const EXPORT_ZIP_MAX = 150

/** Max thumbnails pushed to YouTube per request (quota-friendly). */
export const YOUTUBE_PUSH_MAX = 20

/** Max videos in batch-preview grid before ZIP/push. */
export const BATCH_PREVIEW_MAX = 24

/** YouTube-native pack — reads at tiny thumbnail scale */
export const BADGES = [
  { id: 'tag', name: 'Corner tag', w: 280, h: 280 },
  { id: 'big', name: 'Big number', w: 380, h: 200 },
  { id: 'seal', name: 'Ribbon seal', w: 300, h: 300 },
  { id: 'bar', name: 'Lower bar', w: 440, h: 96 },
]

export const BADGE_IDS = BADGES.map((b) => b.id)

/** Older shape ids → current pack */
const LEGACY_BADGE = {
  type: 'big',
  ticket: 'tag',
  chip: 'bar',
  burst: 'seal',
  banner: 'tag',
  medal: 'bar',
}

export function normalizeBadgeId(id) {
  return LEGACY_BADGE[id] || id
}

export {
  BADGE_FONTS,
  BADGE_FONT_IDS,
  DEFAULT_FONT_ID,
  fontStack,
  resolveBadgeFonts,
  resolveBadgeFontIds,
  fontFacesCss,
  ensureBadgeFonts,
} from '@/libs/badge-fonts'

export {
  BADGE_ACCENTS,
  BADGE_ACCENT_IDS,
  DEFAULT_ACCENT_ID,
  accentMark,
} from '@/libs/badge-accents'

export function formatViews(n) {
  const v = Number(n) || 0
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(v % 1_000_000_000 ? 1 : 0)}B`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(v % 1_000_000 ? 1 : 0)}M`
  if (v >= 1_000) return `${(v / 1_000).toFixed(v % 1_000 ? 1 : 0)}K`
  return String(v)
}

export function milestoneTopText(views, localeId = 'en') {
  return milestoneParts(views, localeId).topText
}

export function getBadge(id) {
  return BADGES.find((b) => b.id === normalizeBadgeId(id)) || BADGES[0]
}

/** Gear / star outline for ribbon seal. */
function starPath(cx, cy, spikes, outerR, innerR) {
  let d = ''
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const a = (Math.PI * i) / spikes - Math.PI / 2
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`
  }
  return `${d}Z`
}

/** Badge width as % of thumbnail width (export-accurate). */
export function badgeWidthPct(badgeId, scale = 1) {
  return (getBadge(badgeId).w * scale * 100) / THUMB_W
}

/** Badge height as % of thumbnail height (export-accurate). */
export function badgeHeightPct(badgeId, scale = 1) {
  return (getBadge(badgeId).h * scale * 100) / THUMB_H
}

export function previewWidthPct(badgeId, scale = 1) {
  return badgeWidthPct(badgeId, scale)
}

const PAD_PCT = 1.5

/** Corner snap → top-left % offset. */
export function positionPreset(key, badgeId, scale = 1) {
  const bw = badgeWidthPct(badgeId, scale)
  const bh = badgeHeightPct(badgeId, scale)
  const p = PAD_PCT
  return (
    {
      br: { x: 100 - p - bw, y: 100 - p - bh },
      bl: { x: p, y: 100 - p - bh },
      tr: { x: 100 - p - bw, y: p },
      tl: { x: p, y: p },
    }[key] || { x: 100 - p - bw, y: 100 - p - bh }
  )
}

export function clampOffset(offset, badgeId, scale = 1) {
  const bw = badgeWidthPct(badgeId, scale)
  const bh = badgeHeightPct(badgeId, scale)
  return {
    x: Math.min(Math.max(0, Number(offset?.x) || 0), Math.max(0, 100 - bw)),
    y: Math.min(Math.max(0, Number(offset?.y) || 0), Math.max(0, 100 - bh)),
  }
}

/** Accept `{ x, y }` or legacy corner key (`br`…). */
export function resolveOffset(offsetOrPosition, badgeId, scale = 1) {
  if (offsetOrPosition && typeof offsetOrPosition === 'object') {
    return clampOffset(offsetOrPosition, badgeId, scale)
  }
  return positionPreset(offsetOrPosition || 'br', badgeId, scale)
}

export function isOffsetPreset(offset, key, badgeId, scale = 1) {
  const p = positionPreset(key, badgeId, scale)
  return Math.abs(p.x - offset.x) < 0.75 && Math.abs(p.y - offset.y) < 0.75
}

export function badgeDataUrl(opts) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildBadgeSvg(opts))}`
}

function fitCase(s) {
  const t = String(s || '')
  return /^[\x00-\x7F]*$/.test(t) ? t.toUpperCase() : t
}

function resolveTheme(theme) {
  return { ...DEFAULT_THEME, ...(theme || {}) }
}

export function buildBadgeSvg({
  badgeId,
  topText,
  bottomText = 'VIEWS',
  number,
  unit,
  theme: themeIn,
  locale = 'en',
  fontId,
  fonts: fontsIn,
  accentId,
}) {
  const top = escapeXml(fitCase(topText || ''))
  const bottom = escapeXml(fitCase(bottomText || ''))
  const num = escapeXml(fitCase(number || topText || ''))
  const unitText = escapeXml(fitCase(unit || ''))
  const ribbonLabel = unitText || top
  const shape = getBadge(badgeId).id
  const { w, h } = getBadge(badgeId)
  const t = resolveTheme(themeIn)
  const ids = resolveBadgeFontIds(fontId, fontsIn)
  const f = resolveBadgeFonts(fontId, fontsIn, locale)
  const faceCss = fontFacesCss(
    [ids.top, ids.number, ids.unit, ids.bottom, locale === 'bn' ? 'bengali' : null].filter(Boolean)
  )
  const face = faceCss ? `<defs><style><![CDATA[${faceCss}]]></style></defs>` : ''
  const accent = accentMark(accentId, shape, t)
  const numSize = String(number || '').length > 2 ? 48 : locale === 'bn' ? 64 : 72
  const ribbonSize = ribbonLabel.length > 8 ? 17 : locale === 'bn' ? 20 : 24
  const bigSize = String(number || topText || '').length > 3 ? 72 : 96
  const svg = (body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${face}${body}${accent}</svg>`

  switch (shape) {
    case 'tag':
      return svg(`
        <polygon points="0,0 ${w},0 ${w},${h}" fill="${t.panel}"/>
        <polygon points="${w - 72},0 ${w},0 ${w},72" fill="${t.ribbon}"/>
        <text transform="rotate(45 ${w * 0.62} ${h * 0.38})" x="${w * 0.62}" y="${h * 0.38}" text-anchor="middle" font-family="${f.top}" font-size="${top.length > 8 ? 28 : 36}" font-weight="900" fill="${t.ink}" stroke="${t.panel}" stroke-width="2.5" paint-order="stroke fill">${top}</text>
        <text transform="rotate(45 ${w * 0.7} ${h * 0.52})" x="${w * 0.7}" y="${h * 0.52}" text-anchor="middle" font-family="${f.bottom}" font-size="${locale === 'bn' ? 18 : 22}" font-weight="800" fill="${t.mute}">${bottom}</text>`)

    case 'big':
      return svg(`
        <text x="${w / 2}" y="${unitText ? 100 : 118}" text-anchor="middle" font-family="${f.number}" font-size="${bigSize}" font-weight="900" fill="${t.ink}" stroke="${t.panel}" stroke-width="5" paint-order="stroke fill">${num}</text>
        ${
          unitText
            ? `<text x="${w / 2}" y="142" text-anchor="middle" font-family="${f.unit}" font-size="${ribbonSize + 4}" font-weight="800" fill="${t.ribbon}">${ribbonLabel}</text>`
            : ''
        }
        <rect x="${w / 2 - 40}" y="158" width="80" height="6" rx="3" fill="${t.ribbon}"/>
        <text x="${w / 2}" y="188" text-anchor="middle" font-family="${f.bottom}" font-size="${locale === 'bn' ? 22 : 26}" font-weight="800" fill="${t.ring}">${bottom}</text>`)

    case 'bar':
      return svg(`
        <rect x="0" y="8" width="${w}" height="80" rx="10" fill="${t.panel}" fill-opacity="0.94"/>
        <rect x="0" y="8" width="12" height="80" fill="${t.ribbon}"/>
        <text x="28" y="42" font-family="${f.top}" font-size="${top.length > 12 ? 24 : 32}" font-weight="900" fill="${t.ink}">${top}</text>
        <text x="28" y="72" font-family="${f.bottom}" font-size="${locale === 'bn' ? 16 : 18}" font-weight="700" fill="${t.mute}">${bottom}</text>`)

    case 'seal':
    default:
      return svg(`
        <path d="${starPath(150, 150, 28, 148, 132)}" fill="${t.ring}"/>
        <circle cx="150" cy="150" r="118" fill="${t.fill}"/>
        <circle cx="150" cy="150" r="108" fill="none" stroke="${t.ring}" stroke-width="2.5" opacity="0.5"/>
        <text x="150" y="${unitText ? 112 : 134}" text-anchor="middle" font-family="${f.number}" font-size="${numSize}" font-weight="900" fill="${t.ink}" stroke="${t.fill}" stroke-width="4" paint-order="stroke fill">${num}</text>
        <rect x="48" y="128" width="204" height="48" rx="4" fill="${t.ribbon}"/>
        <text x="150" y="161" text-anchor="middle" font-family="${f.unit}" font-size="${ribbonSize}" font-weight="800" fill="${t.ink}">${ribbonLabel}</text>
        <text x="150" y="212" text-anchor="middle" font-family="${f.bottom}" font-size="${locale === 'bn' ? 24 : 28}" font-weight="800" fill="${t.ring}" stroke="${t.fill}" stroke-width="2.5" paint-order="stroke fill">${bottom}</text>`)
  }
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

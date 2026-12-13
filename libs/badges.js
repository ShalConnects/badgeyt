/** Sticker-style, thumbnail-readable badge templates (client + server safe). */

import { milestoneParts } from '@/libs/locales'
import { DEFAULT_THEME } from '@/libs/badge-theme'
import { EM_WIDTHS, BN_DIGIT_WIDTHS, BN_PILL_WIDTHS, CAP_H } from '@/libs/badge-metrics'
import { fontFacesCss, fontStack, resolveBadgeFontIds } from '@/libs/badge-fonts'
import { accentAt } from '@/libs/badge-accents'

export const THRESHOLDS = [
  { label: '10', value: 10 },
  { label: '100K', value: 100_000 },
  { label: '500K', value: 500_000 },
  { label: '1M', value: 1_000_000 },
  { label: '10M', value: 10_000_000 },
]

export const POSITIONS = ['br', 'bl', 'tr', 'tl']

/** Default corner: top-left keeps clear of YouTube's duration stamp (bottom-right). */
export const DEFAULT_CORNER = 'tl'

/** Region of a thumbnail YouTube covers with its own UI (% of width/height), shown as a safe-zone overlay. */
export const YT_UI_ZONES = [{ id: 'duration', label: 'Duration', x: 82, y: 87, w: 17, h: 11 }]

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
  { id: 'seal', name: 'Sticker', w: 300, h: 300 },
  { id: 'bar', name: 'Speed bar', w: 440, h: 140 },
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
  accentAt,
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
  return positionPreset(offsetOrPosition || DEFAULT_CORNER, badgeId, scale)
}

export function isOffsetPreset(offset, key, badgeId, scale = 1) {
  const p = positionPreset(key, badgeId, scale)
  return Math.abs(p.x - offset.x) < 0.75 && Math.abs(p.y - offset.y) < 0.75
}

export function badgeDataUrl(opts) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildBadgeSvg(opts))}`
}

/** Nearest corner for a top-left % offset — drives the corner tag's orientation. */
export function cornerForOffset(offset, badgeId, scale = 1) {
  const bw = badgeWidthPct(badgeId, scale)
  const bh = badgeHeightPct(badgeId, scale)
  const cx = (Number(offset?.x) || 0) + bw / 2
  const cy = (Number(offset?.y) || 0) + bh / 2
  return `${cy < 50 ? 't' : 'b'}${cx < 50 ? 'l' : 'r'}`
}

/* ---------- colour ---------- */
const INK = '#0b0b0f'
const hx = (h) => [1, 3, 5].map((i) => parseInt(String(h).slice(i, i + 2), 16) || 0)
const toHex = (a) =>
  `#${a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`
const mixc = (a, b, t) => toHex(hx(a).map((v, i) => v + (hx(b)[i] - v) * t))
const colorDist = (a, b) => Math.hypot(...hx(a).map((v, i) => v - hx(b)[i]))

function rgb2hsl([r, g, b]) {
  r /= 255
  g /= 255
  b /= 255
  const mx = Math.max(r, g, b)
  const mn = Math.min(r, g, b)
  const l = (mx + mn) / 2
  let h = 0
  let s = 0
  if (mx !== mn) {
    const d = mx - mn
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
    h /= 6
  }
  return [h, s, l]
}

function hsl2rgb([h, s, l]) {
  const f = (p, q, t) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)].map((v) => v * 255)
}

/** Lift muddy colours so a matched badge never looks dull. */
const vivid = (c) => {
  const [h, s, l] = rgb2hsl(hx(c))
  return toHex(hsl2rgb([h, Math.max(s, 0.62), Math.min(0.62, Math.max(l, 0.5))]))
}

function palette(t) {
  const ring = vivid(t.ring)
  return {
    a: mixc(ring, '#ffffff', 0.38),
    b: mixc(ring, '#000000', 0.24),
    // pill must stay distinct from the badge body
    rib: colorDist(t.ribbon, ring) < 90 ? mixc(t.fill, '#000000', 0.25) : t.ribbon,
  }
}

/* ---------- text measuring (em widths from real font files) ---------- */
const isBn = (s) => /[ঀ-৿]/.test(s)

function emW(s, fontId) {
  const table = EM_WIDTHS[fontId] || EM_WIDTHS.bebas
  let total = -0.03
  for (const c of String(s)) total += (table[c] ?? BN_DIGIT_WIDTHS[c] ?? 0.45) + 0.03
  return total
}

const esc = (s) => escapeXml(s)
const BN_FAMILY = "'Noto Sans Bengali',sans-serif"
const base = (cy, s) => cy + 0.35 * s
const gloss = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fff" opacity=".13"/>`

/** Text → { label, pillTxt } using the app's number / unit / bottomText contract. */
export function badgeCopy({ number, unit, bottomText }) {
  const n = fitCase(number)
  const u = fitCase(unit)
  const b = fitCase(bottomText)
  const bn = isBn(`${n}${u}${b}`)
  const label = bn || !u ? n : u === 'MILLION' ? `${n}M` : n
  const extra = !bn && u && u !== 'MILLION' ? u : ''
  const pillTxt = bn ? [u, b].filter(Boolean).join(' ') : [extra, b].filter(Boolean).join(' ')
  return { label, pillTxt }
}

function makeKit({ numberFont, pillFont, locale }) {
  const fam = (s, fontId) => (isBn(s) ? BN_FAMILY : fontStack(fontId, locale))
  const T = (s, x, y, size, fill, fontId, sw = 0, stroke = INK, extra = '') =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam(s, fontId)}" font-weight="${isBn(s) ? 800 : 400}" font-size="${size.toFixed(1)}" fill="${fill}"${sw ? ` stroke="${stroke}" stroke-width="${sw}" paint-order="stroke fill" stroke-linejoin="round"` : ''} ${extra}>${esc(s)}</text>`
  const norm = Math.min(1, 0.72 / (CAP_H[numberFont] || 0.72))
  const fit = (s, maxW, maxS) => Math.min(maxS * (isBn(s) ? 1 : norm), maxW / emW(s, numberFont))
  const pillW = (txt, fs) => {
    if (isBn(txt)) return Math.max(104, (BN_PILL_WIDTHS[txt] ?? txt.length * 0.55) * fs + 44)
    return Math.max(104, emW(txt, pillFont) * fs * 0.9 + 3.5 * Math.max(0, txt.length - 1) + 44)
  }
  const pill = (cx, cy, txt, fs, color) => {
    if (!txt) return ''
    const w = pillW(txt, fs)
    const h = fs + 16
    return `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${INK}"/><rect x="${cx - w / 2 + 4.5}" y="${cy - h / 2 + 4.5}" width="${w - 9}" height="${h - 9}" rx="${(h - 9) / 2}" fill="${color}"/>${T(txt, cx, base(cy, fs * 0.9) + 0.5, fs * 0.9, '#fff', pillFont, 0, INK, isBn(txt) ? '' : 'letter-spacing="3.5"')}`
  }
  // baseline that vertically centres the digits for this face (0.35 ≈ Bebas cap-height / 2)
  const nbase = (cy, size, label) => cy + (isBn(label) ? 0.35 : (CAP_H[numberFont] || 0.72) / 2 + 0.0) * size
  return { T, fit, pill, pillW, nbase, nw: (s, size) => emW(s, numberFont) * size }
}

const DIM = {
  seal: [300, 300],
  tag: [280, 280],
  big: [380, 200],
  bar: [440, 140],
}

const CORNERS = {
  tr: { cv: [260, 20], dx: -1, dy: 1, rot: 45, sg: -1 },
  tl: { cv: [20, 20], dx: 1, dy: 1, rot: -45, sg: -1 },
  br: { cv: [260, 260], dx: -1, dy: -1, rot: -45, sg: 1 },
  bl: { cv: [20, 260], dx: 1, dy: -1, rot: 45, sg: 1 },
}

const TEMPLATES = {
  seal: ({ label, pillTxt }, p, kit, acc) => {
    const s = kit.fit(label, 186, 148)
    const lift = isBn(label) ? 7 : 0
    return `<g transform="rotate(-6 150 150)">
<rect x="24" y="54" width="256" height="206" rx="44" fill="#000" opacity=".45" filter="url(#sh)"/>
<rect x="22" y="46" width="256" height="206" rx="44" fill="#fff" stroke="${INK}" stroke-width="6"/>
<rect x="34" y="58" width="232" height="182" rx="33" fill="url(#hg)" stroke="${INK}" stroke-width="4"/>
<rect x="34" y="58" width="232" height="182" rx="33" fill="url(#ht)"/>${gloss(34, 58, 232, 62, 33)}
${kit.T(label, 150, kit.nbase(pillTxt ? 128 - lift : 150 - lift, s, label), s, '#fff', null, 13)}${kit.pill(150, 232, pillTxt, isBn(pillTxt) ? 27 : 30, p.rib)}${accentAt(acc, 262, 54, 64, 10)}</g>`
  },
  tag: ({ label, pillTxt }, p, kit, acc, corner = 'tr') => {
    const C = CORNERS[corner] || CORNERS.tr
    const R = 70.3
    const ri = R - 9
    const k = ri / R
    const [cx, cy] = C.cv
    const ic = [cx + C.dx * R, cy + C.dy * R]
    const tri = [C.cv, [cx + C.dx * 240, cy], [cx, cy + C.dy * 240]].map((q) => q.join(',')).join(' ')
    const s = Math.min(90, 168 / (kit.nw(label, 1) + 1.4))
    const yPill = C.sg * (26 - ri)
    const nb = kit.nbase(0, s, label)
    const yNum = C.sg * ((pillTxt ? 51 : 30) - ri + nb)
    return `<polygon points="${tri}" fill="#000" opacity=".4" filter="url(#sh)" transform="translate(2 4)"/>
<polygon points="${tri}" fill="${INK}" stroke="${INK}" stroke-width="18" stroke-linejoin="round"/>
<polygon points="${tri}" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>
<g transform="translate(${ic[0]} ${ic[1]}) scale(${k}) translate(${-ic[0]} ${-ic[1]})"><polygon points="${tri}" fill="url(#hg)" stroke="${INK}" stroke-width="${4 / k}" stroke-linejoin="round"/><polygon points="${tri}" fill="url(#ht)"/></g>
<g transform="translate(${ic[0]} ${ic[1]}) rotate(${C.rot})">${kit.T(label, 0, kit.nbase(yNum, s, label), s, '#fff', null, 10)}${kit.pill(0, yPill, pillTxt, 22, p.rib)}${accentAt(acc, 0, C.sg * 66, 32, 0)}</g>`
  },
  big: ({ label, pillTxt }, p, kit, acc) => {
    const s = kit.fit(label, 304, 150)
    const y = kit.nbase((pillTxt ? 80 : 98) - (isBn(label) ? 6 : 0), s, label)
    return `${kit.T(label, 190, y + 5, s, INK, null, 34, INK, 'opacity=".4" filter="url(#sh)"')}${kit.T(label, 190, y, s, INK, null, 34)}${kit.T(label, 190, y, s, '#fff', null, 24, '#fff')}${kit.T(label, 190, y, s, 'url(#hg)', null, 10)}${kit.pill(190, 172, pillTxt, 30, p.rib)}${accentAt(acc, Math.min(350, 190 + kit.nw(label, s) / 2 + 28), 30, 56, 10)}`
  },
  bar: ({ label, pillTxt }, p, kit, acc) => {
    const fs = isBn(pillTxt) ? 23 : 28
    const pw = pillTxt ? kit.pillW(pillTxt, fs) : 0
    const gap = pillTxt ? 22 : 0
    const s = kit.fit(label, 280 - pw - gap - 36, 92)
    const nw = kit.nw(label, s)
    const x0 = 262 - (nw + gap + pw) / 2
    return `<g fill="#fff" opacity=".9"><rect x="10" y="38" width="84" height="9" rx="4"/><rect x="6" y="66" width="98" height="9" rx="4" opacity=".7"/><rect x="16" y="94" width="72" height="9" rx="4"/></g>
<g transform="translate(250 70) skewX(-12) translate(-250 -70)">
<rect x="108" y="20" width="316" height="112" rx="24" fill="#000" opacity=".45" filter="url(#sh)"/>
<rect x="104" y="12" width="316" height="116" rx="24" fill="#fff" stroke="${INK}" stroke-width="6"/>
<rect x="114" y="22" width="296" height="96" rx="16" fill="url(#hg)" stroke="${INK}" stroke-width="4"/>
<rect x="114" y="22" width="296" height="96" rx="16" fill="url(#ht)"/>${gloss(114, 22, 296, 34, 16)}
${kit.T(label, x0 + nw / 2, kit.nbase(70, s, label), s, '#fff', null, 11)}${kit.pill(x0 + nw + gap + pw / 2, 70, pillTxt, fs, p.rib)}</g>${accentAt(acc, 414, 22, 54, 8)}`
  },
}

export function buildBadgeSvg({
  badgeId,
  bottomText = 'VIEWS',
  number,
  unit,
  topText,
  theme: themeIn,
  locale = 'en',
  fontId,
  fonts: fontsIn,
  accentId,
  corner,
}) {
  const shape = getBadge(badgeId).id
  const [w, h] = DIM[shape]
  const t = resolveTheme(themeIn)
  const ids = resolveBadgeFontIds(fontId, fontsIn)
  const copy = badgeCopy({ number: number || topText || '', unit, bottomText })
  const p = palette(t)
  const kitFonts = ids
  const kit = makeKit({ numberFont: kitFonts.number, pillFont: kitFonts.bottom, locale })
  // kit text helpers take an explicit font id; null means "number font"
  const numT = kit.T
  kit.T = (s, x, y, size, fill, fontId2, ...rest) => numT(s, x, y, size, fill, fontId2 || kitFonts.number, ...rest)
  const faceCss = fontFacesCss(
    [ids.number, ids.bottom, isBn(`${copy.label}${copy.pillTxt}`) || locale === 'bn' ? 'bengali' : null].filter(Boolean)
  )
  const defs = `<defs>${faceCss ? `<style><![CDATA[${faceCss}]]></style>` : ''}
<linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>
<filter id="sh" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="4"/></filter>
<pattern id="ht" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="6.5" cy="6.5" r="2.8" fill="#000" opacity=".16"/></pattern></defs>`
  const body = TEMPLATES[shape](copy, p, kit, accentId, corner || DEFAULT_CORNER)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${body}</svg>`
}

function fitCase(s) {
  const t = String(s || '')
  return /^[\x00-\x7F]*$/.test(t) ? t.toUpperCase() : t
}

function resolveTheme(theme) {
  return { ...DEFAULT_THEME, ...(theme || {}) }
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

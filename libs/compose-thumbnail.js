import '@/libs/sharp-fonts'
import sharp from 'sharp'
import {
  buildBadgeSvg,
  getBadge,
  resolveOffset,
  cornerForOffset,
  DEFAULT_CORNER,
  THUMB_W,
  THUMB_H,
} from '@/libs/badges'
import { ensureBadgeFonts, resolveBadgeFontIds } from '@/libs/badge-fonts'
import { tierTheme } from '@/libs/badge-theme'
import { themeFromImageBuffer } from '@/libs/badge-theme-server'
import { pickSmartOffset } from '@/libs/smart-place'
import { fetchThumbnailBuffer } from '@/libs/safe-image'
import { getSupabase } from '@/libs/supabase'

/**
 * Original frames are cached per user+video (memory, then private Supabase Storage) so
 * re-push/edit never composites onto an already-badged live thumbnail, and one user's
 * cache can never feed another's export.
 */
const BUCKET = 'thumb-sources'
const MEM_MAX = 80
const mem = new Map()

function memSet(key, buf) {
  if (mem.size >= MEM_MAX) mem.delete(mem.keys().next().value)
  mem.set(key, buf)
}

/** Cache failures are never fatal — fall back to fetching the source again. */
async function cached(key, fetchSource) {
  if (!key) return fetchSource()
  if (mem.has(key)) return mem.get(key)
  const store = getSupabase().storage.from(BUCKET)
  try {
    const { data } = await store.download(key)
    if (data) {
      const buf = Buffer.from(await data.arrayBuffer())
      memSet(key, buf)
      return buf
    }
  } catch {
    /* miss */
  }
  const buf = await fetchSource()
  memSet(key, buf)
  store.upload(key, buf, { contentType: 'application/octet-stream', upsert: true }).catch(() => {})
  return buf
}

const loadSourceBuffer = ({ userId, videoId, thumbnailUrl, thumbnailBuffer }) =>
  thumbnailBuffer
    ? Buffer.from(thumbnailBuffer)
    : cached(userId && videoId && `${userId}/${videoId}.bin`, () =>
        fetchThumbnailBuffer(thumbnailUrl, { videoId })
      )

// YouTube rejects custom thumbnails over 2 MB; photographic frames can exceed it as truecolour PNG.
const YT_MAX_BYTES = 2 * 1024 * 1024
const toPng = async (img) => {
  const full = await img.clone().png().toBuffer()
  return full.length <= YT_MAX_BYTES
    ? full
    : img.png({ palette: true, quality: 90, compressionLevel: 9 }).toBuffer()
}

/**
 * Composite a milestone badge onto a YouTube thumbnail. Returns PNG Buffer.
 * Pass `videoId` so re-push/edit uses the original frame, not the live custom thumb.
 */
export async function composeThumbnail({
  userId,
  videoId,
  thumbnailUrl,
  thumbnailBuffer,
  badgeId = 'seal',
  topText,
  bottomText = 'VIEWS',
  number,
  unit,
  position = DEFAULT_CORNER,
  offset,
  scale = 1,
  rotate = 0,
  matchColors = true,
  locale = 'en',
  fontId,
  fonts,
  accentId,
  theme: themeIn,
  smartPlace = false,
  smartCorners,
}) {
  const raw = await loadSourceBuffer({ userId, videoId, thumbnailUrl, thumbnailBuffer })

  const base = await sharp(raw)
    .resize(THUMB_W, THUMB_H, { fit: 'cover', position: 'centre' })
    .png()
    .toBuffer()

  const theme =
    themeIn ||
    (matchColors !== false ? await themeFromImageBuffer(raw) : tierTheme({ number, unit }))

  const meta = getBadge(badgeId)
  const fontIds = resolveBadgeFontIds(fontId, fonts)
  await ensureBadgeFonts([
    fontIds.top,
    fontIds.number,
    fontIds.unit,
    fontIds.bottom,
    locale === 'bn' ? 'bengali' : null,
  ])
  const placeOffset = smartPlace
    ? await pickSmartOffset(raw, badgeId, scale, smartCorners)
    : offset
  const place = resolveOffset(placeOffset ?? position, badgeId, scale)
  const svg = buildBadgeSvg({
    badgeId,
    topText,
    bottomText,
    number,
    unit,
    theme,
    locale,
    fontId,
    fonts,
    accentId,
    corner: cornerForOffset(place, badgeId, scale),
  })
  const bw = Math.round(meta.w * scale)
  const bh = Math.round(meta.h * scale)
  let badge = await sharp(Buffer.from(svg)).resize(bw, bh).png().toBuffer()

  const deg = Number(rotate) || 0
  if (deg) {
    badge = await sharp(badge)
      .rotate(deg, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer()
  }

  const centerX = (place.x / 100) * THUMB_W + bw / 2
  const centerY = (place.y / 100) * THUMB_H + bh / 2
  const out = await sharp(badge).metadata()
  const ow = out.width || bw
  const oh = out.height || bh
  const left = Math.max(0, Math.min(THUMB_W - ow, Math.round(centerX - ow / 2)))
  const top = Math.max(0, Math.min(THUMB_H - oh, Math.round(centerY - oh / 2)))

  return toPng(sharp(base).composite([{ input: badge, left, top }]))
}

export { THUMB_W as THUMB_WIDTH, THUMB_H as THUMB_HEIGHT }

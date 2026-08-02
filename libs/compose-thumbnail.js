import fs from 'fs'
import path from 'path'
import sharp from 'sharp'
import { buildBadgeSvg, getBadge, resolveOffset, THUMB_W, THUMB_H } from '@/libs/badges'
import { ensureBadgeFonts, resolveBadgeFontIds } from '@/libs/badge-fonts'
import { DEFAULT_THEME } from '@/libs/badge-theme'
import { themeFromImageBuffer } from '@/libs/badge-theme-server'
import { pickSmartOffset } from '@/libs/smart-place'
import { fetchThumbnailBuffer } from '@/libs/safe-image'

/** Persist original frames so re-push/edit never composites onto an already-badged live thumb. */
const SOURCE_DIR = path.join(process.cwd(), '.data', 'thumb-sources')
const MEM_MAX = 80
const mem = new Map()

function memSet(videoId, buf) {
  if (mem.size >= MEM_MAX) mem.delete(mem.keys().next().value)
  mem.set(videoId, buf)
}

function sourcePath(videoId) {
  return path.join(SOURCE_DIR, `${videoId}.bin`)
}

function readPersisted(videoId) {
  try {
    const file = sourcePath(videoId)
    if (fs.existsSync(file)) return fs.readFileSync(file)
  } catch {
    /* ignore */
  }
  return null
}

function writePersisted(videoId, buf) {
  try {
    fs.mkdirSync(SOURCE_DIR, { recursive: true })
    fs.writeFileSync(sourcePath(videoId), buf)
  } catch (e) {
    console.log('[compose]', 'source-persist-failed', e.message)
  }
}

async function loadSourceBuffer(videoId, thumbnailUrl, thumbnailBuffer) {
  if (thumbnailBuffer) return Buffer.from(thumbnailBuffer)

  if (videoId && mem.has(videoId)) {
    console.log('[compose]', 'source-cache-hit:mem', videoId)
    return mem.get(videoId)
  }

  if (videoId) {
    const disk = readPersisted(videoId)
    if (disk) {
      memSet(videoId, disk)
      console.log('[compose]', 'source-cache-hit:disk', videoId)
      return disk
    }
  }

  const buf = await fetchThumbnailBuffer(thumbnailUrl)

  if (videoId) {
    memSet(videoId, buf)
    writePersisted(videoId, buf)
    console.log('[compose]', 'source-cache-store', { videoId, bytes: buf.length })
  }
  return buf
}

/**
 * Composite a milestone badge onto a YouTube thumbnail. Returns PNG Buffer.
 * Pass `videoId` so re-push/edit uses the original frame, not the live custom thumb.
 */
export async function composeThumbnail({
  videoId,
  thumbnailUrl,
  thumbnailBuffer,
  badgeId = 'seal',
  topText,
  bottomText = 'VIEWS',
  number,
  unit,
  position = 'br',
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
  const raw = await loadSourceBuffer(videoId, thumbnailUrl, thumbnailBuffer)

  const base = await sharp(raw)
    .resize(THUMB_W, THUMB_H, { fit: 'cover', position: 'centre' })
    .png()
    .toBuffer()

  const theme =
    themeIn ||
    (matchColors !== false ? await themeFromImageBuffer(raw) : { ...DEFAULT_THEME })

  const meta = getBadge(badgeId)
  const fontIds = resolveBadgeFontIds(fontId, fonts)
  await ensureBadgeFonts([
    fontIds.top,
    fontIds.number,
    fontIds.unit,
    fontIds.bottom,
    locale === 'bn' ? 'bengali' : null,
  ])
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

  const placeOffset = smartPlace
    ? await pickSmartOffset(raw, badgeId, scale, smartCorners)
    : offset
  const place = resolveOffset(placeOffset ?? position, badgeId, scale)
  const centerX = (place.x / 100) * THUMB_W + bw / 2
  const centerY = (place.y / 100) * THUMB_H + bh / 2
  const out = await sharp(badge).metadata()
  const ow = out.width || bw
  const oh = out.height || bh
  const left = Math.max(0, Math.min(THUMB_W - ow, Math.round(centerX - ow / 2)))
  const top = Math.max(0, Math.min(THUMB_H - oh, Math.round(centerY - oh / 2)))

  return sharp(base)
    .composite([{ input: badge, left, top }])
    .png()
    .toBuffer()
}

export { THUMB_W as THUMB_WIDTH, THUMB_H as THUMB_HEIGHT }

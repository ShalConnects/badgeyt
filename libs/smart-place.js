import '@/libs/sharp-fonts'
import sharp from 'sharp'
import { POSITIONS, positionPreset, badgeWidthPct, badgeHeightPct } from '@/libs/badges'

/** Penalty added to a corner's busy score (YouTube's duration stamp sits bottom-right). */
export const CORNER_BIAS = { br: 6, tr: 2, bl: 0, tl: 0 }

/** Edge/detail energy in a % rect on a greyscale buffer (lower = emptier = better for badge). */
function regionBusy(gray, w, h, xPct, yPct, wPct, hPct) {
  const x1 = Math.max(0, Math.floor((xPct / 100) * w))
  const y1 = Math.max(0, Math.floor((yPct / 100) * h))
  const x2 = Math.min(w, Math.ceil(((xPct + wPct) / 100) * w))
  const y2 = Math.min(h, Math.ceil(((yPct + hPct) / 100) * h))
  let sum = 0
  let n = 0
  for (let y = y1; y < y2; y++) {
    for (let x = x1; x < x2; x++) {
      const i = y * w + x
      const v = gray[i]
      const r = x + 1 < x2 ? gray[i + 1] : v
      const d = y + 1 < y2 ? gray[i + w] : v
      sum += Math.abs(v - r) + Math.abs(v - d)
      n++
    }
  }
  return n ? sum / n : Number.POSITIVE_INFINITY
}

/**
 * Pick the least-busy corner for a badge on this frame.
 * @param {string[]} [corners=POSITIONS]
 * @returns {{ x: number, y: number }}
 */
export async function pickSmartOffset(imageBuffer, badgeId, scale = 1, corners = POSITIONS) {
  const keys = corners?.length ? corners : POSITIONS
  const { data, info } = await sharp(imageBuffer)
    .resize(80, 45, { fit: 'cover' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const bw = badgeWidthPct(badgeId, scale)
  const bh = badgeHeightPct(badgeId, scale)
  let bestKey = keys[0] || 'br'
  let bestScore = Number.POSITIVE_INFINITY

  for (const key of keys) {
    const preset = positionPreset(key, badgeId, scale)
    const score = regionBusy(data, info.width, info.height, preset.x, preset.y, bw, bh) + (CORNER_BIAS[key] || 0)
    if (score < bestScore) {
      bestScore = score
      bestKey = key
    }
  }

  return positionPreset(bestKey, badgeId, scale)
}

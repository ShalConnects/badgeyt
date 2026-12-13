import '@/libs/sharp-fonts'
import sharp from 'sharp'
import { themeFromPixels, DEFAULT_THEME } from '@/libs/badge-theme'

/** Server-only: theme from an image buffer (thumbnail source). */
export async function themeFromImageBuffer(buf) {
  if (!buf?.length) return { ...DEFAULT_THEME }
  try {
    const { data, info } = await sharp(buf)
      .resize(48, 48, { fit: 'cover' })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    return themeFromPixels(data, info.width, info.height)
  } catch {
    return { ...DEFAULT_THEME }
  }
}

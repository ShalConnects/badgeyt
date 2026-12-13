/**
 * @jest-environment node
 */
import '@/libs/sharp-fonts'
import sharp from 'sharp'
import { buildBadgeSvg, BADGE_IDS, cornerForOffset } from '@/libs/badges'
import { milestoneParts } from '@/libs/locales'
import { tierTheme, tierKeyFromParts, themeForColorMode, colorPayload } from '@/libs/badge-theme'

const VIEWS = [10, 100_000, 500_000, 1_000_000, 10_000_000]

async function edgeAlpha(svg) {
  const { data, info } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  let max = 0
  for (let x = 0; x < W; x++) max = Math.max(max, data[x * 4 + 3], data[((H - 1) * W + x) * 4 + 3])
  for (let y = 0; y < H; y++) max = Math.max(max, data[y * W * 4 + 3], data[(y * W + W - 1) * 4 + 3])
  return max
}

describe('badge templates', () => {
  it('never touch the canvas edge (no clipping)', async () => {
    const bad = []
    for (const badgeId of BADGE_IDS) {
      for (const v of VIEWS) {
        for (const locale of ['en']) {
          for (const fontId of ['bebas', 'anton', 'archivo']) {
            for (const corner of badgeId === 'tag' ? ['tr', 'tl', 'br', 'bl'] : ['tl']) {
              const parts = milestoneParts(v, locale)
              const svg = buildBadgeSvg({ badgeId, ...parts, theme: tierTheme(parts), locale, fontId, corner, accentId: 'crown' })
              if ((await edgeAlpha(svg)) > 12) bad.push(`${badgeId}/${corner}/${v}/${locale}/${fontId}`)
            }
          }
        }
      }
    }
    expect(bad).toEqual([])
  }, 120_000)

  it('renders number-only when the label pill is empty', () => {
    const parts = milestoneParts(1_000_000, 'en')
    const withPill = buildBadgeSvg({ badgeId: 'seal', ...parts })
    const without = buildBadgeSvg({ badgeId: 'seal', ...parts, bottomText: '' })
    expect(withPill).toContain('VIEWS')
    expect(without).not.toContain('VIEWS')
  })
})

describe('tier colours', () => {
  it('does not crash without badge copy (no video selected yet)', () => {
    expect(tierKeyFromParts(null)).toBe(10)
    expect(themeForColorMode('tier', null, null, null).ring).toBe('#E8A06A')
  })

  it('pick a tier from number/unit, English and Bangla', () => {
    expect(tierKeyFromParts(milestoneParts(10, 'en'))).toBe(10)
    expect(tierKeyFromParts(milestoneParts(100_000, 'en'))).toBe('100K')
    expect(tierKeyFromParts(milestoneParts(500_000, 'en'))).toBe('500K')
    expect(tierKeyFromParts(milestoneParts(1_000_000, 'en'))).toBe('1M')
    expect(tierKeyFromParts(milestoneParts(10_000_000, 'bn'))).toBe('10M')
    expect(tierKeyFromParts(milestoneParts(100_000, 'bn'))).toBe('100K')
  })

  it('tier mode sends no theme to the API; old "classic" maps to tier', () => {
    expect(colorPayload('tier')).toEqual({ matchColors: false })
    expect(colorPayload('classic')).toEqual({ matchColors: false })
    expect(themeForColorMode('classic', null, null, milestoneParts(1_000_000, 'en')).ring).toBe('#FFC21A')
  })
})

describe('cornerForOffset', () => {
  it('maps an offset to the nearest corner', () => {
    expect(cornerForOffset({ x: 1.5, y: 1.5 }, 'tag')).toBe('tl')
    expect(cornerForOffset({ x: 70, y: 60 }, 'tag')).toBe('br')
  })
})

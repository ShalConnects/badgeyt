/** YouTube / achievement badge fonts — registry + face cache for SVG preview & Sharp. */

export const DEFAULT_FONT_ID = 'bebas'

/** 10 popular display faces (Impact = system; others from /public/fonts). */
export const BADGE_FONTS = [
  { id: 'bebas', label: 'Bebas', family: 'Bebas Neue', file: 'BebasNeue-Regular.ttf' },
  { id: 'anton', label: 'Anton', family: 'Anton', file: 'Anton-Regular.ttf' },
  { id: 'impact', label: 'Impact', family: 'Impact', file: null, fallback: 'Arial Black,sans-serif' },
  { id: 'archivo', label: 'Archivo', family: 'Archivo Black', file: 'ArchivoBlack-Regular.ttf' },
  { id: 'oswald', label: 'Oswald', family: 'Oswald', file: 'Oswald-Bold.ttf' },
  { id: 'montserrat', label: 'Montserrat', family: 'Montserrat', alt: 'Montserrat Thin', file: 'Montserrat-Black.ttf' },
  { id: 'poppins', label: 'Poppins', family: 'Poppins', file: 'Poppins-ExtraBold.ttf' },
  { id: 'bangers', label: 'Bangers', family: 'Bangers', file: 'Bangers-Regular.ttf' },
  { id: 'luckiest', label: 'Luckiest', family: 'Luckiest Guy', file: 'LuckiestGuy-Regular.ttf' },
  { id: 'bengali', label: 'Bengali', family: 'Noto Sans Bengali', file: 'NotoSansBengali-Bold.ttf' },
]

export const BADGE_FONT_IDS = BADGE_FONTS.map((f) => f.id)

const faceB64 = new Map()

function fontMeta(fontId, locale = 'en') {
  return (
    BADGE_FONTS.find((f) => f.id === fontId) ||
    (locale === 'bn' ? BADGE_FONTS.find((f) => f.id === 'bengali') : BADGE_FONTS[0])
  )
}

export function fontStack(fontId, locale = 'en') {
  const hit = fontMeta(fontId, locale)
  const fb = hit.fallback || 'Arial Black,sans-serif'
  return `'${hit.family}',${hit.alt ? `'${hit.alt}',` : ''}${fb}`
}

export function resolveBadgeFontIds(fontId = DEFAULT_FONT_ID, fonts) {
  const base = fontId || DEFAULT_FONT_ID
  return {
    top: fonts?.top || base,
    number: fonts?.number || base,
    unit: fonts?.unit || base,
    bottom: fonts?.bottom || base,
  }
}

/** Resolve per-line CSS stacks; missing roles fall back to base fontId. */
export function resolveBadgeFonts(fontId = DEFAULT_FONT_ID, fonts, locale = 'en') {
  const ids = resolveBadgeFontIds(fontId, fonts)
  return {
    top: fontStack(ids.top, locale),
    number: fontStack(ids.number, locale),
    unit: fontStack(ids.unit, locale),
    bottom: fontStack(ids.bottom, locale),
  }
}

export function fontFacesCss(ids) {
  let css = ''
  for (const id of new Set(ids.filter(Boolean))) {
    const f = BADGE_FONTS.find((x) => x.id === id)
    if (!f?.file) continue
    const b64 = faceB64.get(id)
    if (!b64) continue
    css += `@font-face{font-family:'${f.family}';src:url(data:font/ttf;base64,${b64}) format('truetype');font-weight:400 900;font-display:block}`
  }
  return css
}

function toB64(buf) {
  if (typeof Buffer !== 'undefined') return Buffer.from(buf).toString('base64')
  const bytes = new Uint8Array(buf)
  let s = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    s += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(s)
}

/** Load font bytes into cache (and document.fonts in the browser). */
export async function ensureBadgeFonts(ids) {
  const list = ids?.length ? [...new Set(ids)] : BADGE_FONTS.map((f) => f.id)
  const missing = list.filter((id) => {
    const f = BADGE_FONTS.find((x) => x.id === id)
    return f?.file && !faceB64.has(id)
  })
  if (!missing.length) return

  if (typeof window === 'undefined') {
    const fs = await import('fs/promises')
    const path = await import('path')
    const dir = path.join(process.cwd(), 'public', 'fonts')
    await Promise.all(
      missing.map(async (id) => {
        const f = BADGE_FONTS.find((x) => x.id === id)
        const buf = await fs.readFile(path.join(dir, f.file))
        faceB64.set(id, buf.toString('base64'))
      })
    )
    return
  }

  await Promise.all(
    missing.map(async (id) => {
      const f = BADGE_FONTS.find((x) => x.id === id)
      const res = await fetch(`/fonts/${f.file}`)
      if (!res.ok) return
      const buf = await res.arrayBuffer()
      faceB64.set(id, toB64(buf))
      if (typeof FontFace !== 'undefined') {
        const face = new FontFace(f.family, buf, { weight: '400 900' })
        await face.load()
        document.fonts.add(face)
      }
    })
  )
}

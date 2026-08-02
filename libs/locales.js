/** Locale packs for milestone badge copy. Add languages here only. */

const BN = '০১২৩৪৫৬৭৮৯'

export const LOCALES = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'bn', label: 'Bangla', native: 'বাংলা' },
]

export function getLocale(id) {
  return LOCALES.find((l) => l.id === id) || LOCALES[0]
}

export function toLocaleDigits(n, localeId = 'en') {
  const s = String(n)
  if (localeId !== 'bn') return s
  return s.replace(/\d/g, (d) => BN[d] || d)
}

/**
 * Milestone-accurate badge parts from real view count.
 * @returns {{ number, unit, viewsWord, topText, bottomText }}
 */
export function milestoneParts(views, localeId = 'en') {
  const v = Number(views) || 0
  const loc = getLocale(localeId).id

  if (loc === 'bn') {
    if (v >= 1_000_000) {
      const m = Math.floor(v / 1_000_000)
      const number = toLocaleDigits(m, 'bn')
      return {
        number,
        unit: 'মিলিয়ন',
        viewsWord: 'ভিউ',
        topText: `${number} মিলিয়ন`,
        bottomText: 'ভিউ',
      }
    }
    if (v >= 100_000) {
      const k = Math.floor(v / 1000)
      const number = toLocaleDigits(k, 'bn')
      return {
        number,
        unit: 'হাজার',
        viewsWord: 'ভিউ',
        topText: `${number}K`,
        bottomText: 'ভিউ',
      }
    }
    const number = toLocaleDigits(v, 'bn')
    return { number, unit: '', viewsWord: 'ভিউ', topText: number, bottomText: 'ভিউ' }
  }

  // English (default) — short readable milestones
  if (v >= 1_000_000) {
    const m = Math.floor(v / 1_000_000)
    return {
      number: String(m),
      unit: 'MILLION',
      viewsWord: 'VIEWS',
      topText: m === 1 ? '1 MILLION' : `${m} MILLION`,
      bottomText: 'VIEWS',
    }
  }
  if (v >= 100_000) {
    const label = v >= 500_000 ? '500K' : '100K'
    return {
      number: label,
      unit: '',
      viewsWord: 'VIEWS',
      topText: label,
      bottomText: 'VIEWS',
    }
  }
  const short = v >= 1000 ? `${Math.floor(v / 1000)}K` : String(v)
  return {
    number: short,
    unit: '',
    viewsWord: 'VIEWS',
    topText: short.toUpperCase(),
    bottomText: 'VIEWS',
  }
}

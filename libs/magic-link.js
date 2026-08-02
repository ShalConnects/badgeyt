import crypto from 'crypto'
import { upsertUserByEmail, consumeMagicTokenRow } from '@/libs/db/users'
import { sendMagicLinkEmail } from './resend'
import { getUrl } from '@/config/app'
import { logError } from './logger'

const TOKEN_TTL_MS = 10 * 60 * 1000

function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex')
}

export async function requestMagicLink(email) {
  const normalized = email.toLowerCase().trim()
  const raw = crypto.randomBytes(32).toString('hex')

  await upsertUserByEmail(normalized, {
    set: {
      magicTokenHash: hashToken(raw),
      magicTokenExpires: new Date(Date.now() + TOKEN_TTL_MS).toISOString(),
    },
    setOnInsert: { name: normalized.split('@')[0], email: normalized },
  })

  await sendMagicLinkEmail({
    to: normalized,
    url: getUrl(`/auth/verify?token=${raw}`),
  })
}

export async function consumeMagicToken(raw) {
  if (!raw) return null
  try {
    return await consumeMagicTokenRow(hashToken(raw))
  } catch (error) {
    logError('consumeMagicToken failed', error)
    return null
  }
}

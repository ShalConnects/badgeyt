/**
 * Symmetric seal for OAuth tokens at rest (AES-256-GCM).
 * Legacy plaintext values still open() for one-way migration on save.
 */
import crypto from 'crypto'

const PREFIX = 'v1'

function key() {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error('NEXTAUTH_SECRET required for token encryption')
  return crypto.createHash('sha256').update(secret).digest()
}

export function sealToken(plain) {
  if (!plain || String(plain).startsWith(`${PREFIX}:`)) return plain || null
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv)
  const enc = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${PREFIX}:${iv.toString('base64url')}:${tag.toString('base64url')}:${enc.toString('base64url')}`
}

export function openToken(sealed) {
  if (!sealed) return null
  const s = String(sealed)
  if (!s.startsWith(`${PREFIX}:`)) return s
  const [, ivB64, tagB64, dataB64] = s.split(':')
  const decipher = crypto.createDecipheriv('aes-256-gcm', key(), Buffer.from(ivB64, 'base64url'))
  decipher.setAuthTag(Buffer.from(tagB64, 'base64url'))
  return Buffer.concat([
    decipher.update(Buffer.from(dataB64, 'base64url')),
    decipher.final(),
  ]).toString('utf8')
}

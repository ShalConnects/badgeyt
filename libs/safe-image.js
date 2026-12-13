/**
 * SSRF-safe thumbnail fetch — allowlisted YouTube CDN hosts + byte cap.
 */

const ALLOWED_HOSTS = new Set([
  'i.ytimg.com',
  'yt3.ggpht.com',
  'yt3.googleusercontent.com',
])

const MAX_BYTES = 5 * 1024 * 1024

function validationError(message) {
  const err = new Error(message)
  err.name = 'ValidationError'
  return err
}

/**
 * @param {string} [videoId] when given, the URL must be that video's own thumbnail
 * @returns {URL}
 */
export function assertThumbnailUrl(raw, videoId) {
  let url
  try {
    url = new URL(String(raw || ''))
  } catch {
    throw validationError('Invalid thumbnail URL')
  }
  if (url.protocol !== 'https:') throw validationError('Thumbnail URL must be HTTPS')
  if (!ALLOWED_HOSTS.has(url.hostname)) {
    throw validationError('Thumbnail host not allowed')
  }
  if (videoId && !url.pathname.startsWith(`/vi/${videoId}/`)) {
    throw validationError('Thumbnail does not belong to this video')
  }
  return url
}

/** Fetch an allowlisted thumbnail into a Buffer (hard size limit). */
export async function fetchThumbnailBuffer(raw, { cache = 'no-store', videoId } = {}) {
  const url = assertThumbnailUrl(raw, videoId)
  const res = await fetch(url, { cache, redirect: 'manual' })
  if (res.status >= 300 && res.status < 400) {
    throw validationError('Thumbnail redirects are not allowed')
  }
  if (!res.ok) throw new Error(`Failed to fetch thumbnail (${res.status})`)

  const len = Number(res.headers.get('content-length') || 0)
  if (len > MAX_BYTES) throw validationError('Thumbnail too large')

  const buf = Buffer.from(await res.arrayBuffer())
  if (buf.length > MAX_BYTES) throw validationError('Thumbnail too large')
  return buf
}

/**
 * YouTube OAuth helpers — owner channel + thumbnail upload.
 * Requires Google OAuth with youtube.upload scope (see next-auth).
 */

import { findUserById, findUserByEmail, updateUser } from '@/libs/db/users'
import { openToken, sealToken } from '@/libs/token-crypto'

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const YT_API = 'https://www.googleapis.com/youtube/v3'
const YT_UPLOAD = 'https://www.googleapis.com/upload/youtube/v3'

export const YOUTUBE_UPLOAD_SCOPE = 'https://www.googleapis.com/auth/youtube.upload'
/** Channel lookup needs readonly; push needs upload. */
export const YOUTUBE_AUTH_SCOPES = [
  YOUTUBE_UPLOAD_SCOPE,
  'https://www.googleapis.com/auth/youtube.readonly',
].join(' ')

export async function fetchMineChannel(accessToken) {
  const url = new URL(`${YT_API}/channels`)
  url.searchParams.set('part', 'snippet')
  url.searchParams.set('mine', 'true')
  const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error?.message || 'Failed to load YouTube channel')
  const item = data.items?.[0]
  if (!item) {
    return null
  }
  const channel = { id: item.id, title: item.snippet?.title || '' }
  return channel
}

async function refreshAccessToken(refreshToken) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error_description || data.error || 'Token refresh failed')
  return {
    accessToken: data.access_token,
    expiresAt: new Date(Date.now() + (data.expires_in || 3600) * 1000),
    refreshToken: data.refresh_token || null,
  }
}

/** Valid access token + linked channel id for a user. */
export async function getValidYouTubeToken(userId) {
  const user = await findUserById(userId, { withSecrets: true })
  const accessToken = openToken(user?.youtubeAccessToken)
  const refreshToken = openToken(user?.youtubeRefreshToken)

  if (!user?.youtubeChannelId || (!accessToken && !refreshToken)) {
    const err = new Error('Connect YouTube (Google) to push thumbnails')
    err.name = 'ValidationError'
    throw err
  }

  const fresh =
    accessToken &&
    user.youtubeTokenExpires &&
    user.youtubeTokenExpires.getTime() > Date.now() + 60_000

  if (fresh) {
    return { accessToken, channelId: user.youtubeChannelId }
  }

  if (!refreshToken) {
    const err = new Error('YouTube session expired — sign in with Google again')
    err.name = 'ValidationError'
    throw err
  }

  const refreshed = await refreshAccessToken(refreshToken)
  const patch = {
    youtubeAccessToken: sealToken(refreshed.accessToken),
    youtubeTokenExpires: refreshed.expiresAt.toISOString(),
  }
  if (refreshed.refreshToken) patch.youtubeRefreshToken = sealToken(refreshed.refreshToken)
  else if (refreshToken) patch.youtubeRefreshToken = sealToken(refreshToken)
  await updateUser({ id: userId }, patch)
  return { accessToken: refreshed.accessToken, channelId: user.youtubeChannelId }
}

/** Keep only video ids owned by channelId. */
export async function filterOwnedVideoIds(videoIds, channelId, accessToken) {
  if (!videoIds.length) return []
  const url = new URL(`${YT_API}/videos`)
  url.searchParams.set('part', 'snippet')
  url.searchParams.set('id', videoIds.join(','))
  const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data?.error?.message || 'Failed to verify video ownership')
  }
  const owned = (data.items || [])
    .filter((it) => it.snippet?.channelId === channelId)
    .map((it) => it.id)
  return owned
}

export async function setVideoThumbnail(videoId, pngBuffer, accessToken) {
  const res = await fetch(
    `${YT_UPLOAD}/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'image/png',
        'Content-Length': String(pngBuffer.length),
      },
      body: pngBuffer,
    }
  )
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data?.error?.message || 'Thumbnail upload failed')
    err.status = res.status
    throw err
  }
  return data
}

/** Persist Google YouTube tokens + channel on the user. */
export async function saveYouTubeAuth(email, account) {
  if (!email || !account?.access_token) {
    return
  }
  const existing = await findUserByEmail(email, { withSecrets: true })

  let channel = null
  try {
    channel = await fetchMineChannel(account.access_token)
  } catch (e) {
  }

  const expiresAt = account.expires_at
    ? new Date(account.expires_at * 1000)
    : new Date(Date.now() + (account.expires_in || 3600) * 1000)

  const refreshPlain = account.refresh_token || openToken(existing?.youtubeRefreshToken)
  const updated = await updateUser(
    { email: email.toLowerCase() },
    {
      youtubeAccessToken: sealToken(account.access_token),
      youtubeRefreshToken: sealToken(refreshPlain),
      youtubeTokenExpires: expiresAt.toISOString(),
      ...(channel
        ? { youtubeChannelId: channel.id, youtubeChannelTitle: channel.title }
        : {}),
    }
  )
}

/**
 * YouTube OAuth helpers — owner channel + thumbnail upload.
 * Requires Google OAuth with youtube.upload scope (see next-auth).
 */

import { connectDB } from '@/libs/mongo'
import User from '@/models/User'
import { openToken, sealToken } from '@/libs/token-crypto'

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const YT_API = 'https://www.googleapis.com/youtube/v3'
const YT_UPLOAD = 'https://www.googleapis.com/upload/youtube/v3'
const LOG = '[yt-auth]'

function mask(token) {
  if (!token) return null
  return `${String(token).slice(0, 6)}…(${String(token).length})`
}

export const YOUTUBE_UPLOAD_SCOPE = 'https://www.googleapis.com/auth/youtube.upload'
/** Channel lookup needs readonly; push needs upload. */
export const YOUTUBE_AUTH_SCOPES = [
  YOUTUBE_UPLOAD_SCOPE,
  'https://www.googleapis.com/auth/youtube.readonly',
].join(' ')

export async function fetchMineChannel(accessToken) {
  console.log(LOG, 'fetchMineChannel:start')
  const url = new URL(`${YT_API}/channels`)
  url.searchParams.set('part', 'snippet')
  url.searchParams.set('mine', 'true')
  const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } })
  const data = await res.json()
  console.log(LOG, 'fetchMineChannel:response', {
    status: res.status,
    ok: res.ok,
    itemCount: data.items?.length ?? 0,
    error: data?.error || null,
  })
  if (!res.ok) throw new Error(data?.error?.message || 'Failed to load YouTube channel')
  const item = data.items?.[0]
  if (!item) {
    console.log(LOG, 'fetchMineChannel:no-channel-items')
    return null
  }
  const channel = { id: item.id, title: item.snippet?.title || '' }
  console.log(LOG, 'fetchMineChannel:ok', channel)
  return channel
}

async function refreshAccessToken(refreshToken) {
  console.log(LOG, 'refreshAccessToken:start', { refreshToken: mask(refreshToken) })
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
  console.log(LOG, 'refreshAccessToken:response', {
    status: res.status,
    ok: res.ok,
    error: data.error || null,
    hasAccessToken: Boolean(data.access_token),
  })
  if (!res.ok) throw new Error(data.error_description || data.error || 'Token refresh failed')
  return {
    accessToken: data.access_token,
    expiresAt: new Date(Date.now() + (data.expires_in || 3600) * 1000),
    refreshToken: data.refresh_token || null,
  }
}

/** Valid access token + linked channel id for a user. */
export async function getValidYouTubeToken(userId) {
  console.log(LOG, 'getValidYouTubeToken:start', { userId })
  await connectDB()
  const user = await User.findById(userId).select(
    '+youtubeAccessToken +youtubeRefreshToken youtubeTokenExpires youtubeChannelId'
  )
  console.log(LOG, 'getValidYouTubeToken:user', {
    found: Boolean(user),
    channelId: user?.youtubeChannelId || null,
    hasAccess: Boolean(user?.youtubeAccessToken),
    hasRefresh: Boolean(user?.youtubeRefreshToken),
    expiresAt: user?.youtubeTokenExpires || null,
  })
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
    console.log(LOG, 'getValidYouTubeToken:using-cached-token')
    return { accessToken, channelId: user.youtubeChannelId }
  }

  if (!refreshToken) {
    const err = new Error('YouTube session expired — sign in with Google again')
    err.name = 'ValidationError'
    throw err
  }

  console.log(LOG, 'getValidYouTubeToken:refreshing')
  const refreshed = await refreshAccessToken(refreshToken)
  user.youtubeAccessToken = sealToken(refreshed.accessToken)
  user.youtubeTokenExpires = refreshed.expiresAt
  if (refreshed.refreshToken) user.youtubeRefreshToken = sealToken(refreshed.refreshToken)
  else if (refreshToken && user.youtubeRefreshToken && !String(user.youtubeRefreshToken).startsWith('v1:')) {
    user.youtubeRefreshToken = sealToken(refreshToken) // migrate plaintext
  }
  await user.save()
  console.log(LOG, 'getValidYouTubeToken:refreshed-ok')
  return { accessToken: refreshed.accessToken, channelId: user.youtubeChannelId }
}

/** Keep only video ids owned by channelId. */
export async function filterOwnedVideoIds(videoIds, channelId, accessToken) {
  console.log(LOG, 'filterOwnedVideoIds:start', { count: videoIds.length, channelId })
  if (!videoIds.length) return []
  const url = new URL(`${YT_API}/videos`)
  url.searchParams.set('part', 'snippet')
  url.searchParams.set('id', videoIds.join(','))
  const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } })
  const data = await res.json()
  if (!res.ok) {
    console.log(LOG, 'filterOwnedVideoIds:error', data?.error || res.status)
    throw new Error(data?.error?.message || 'Failed to verify video ownership')
  }
  const owned = (data.items || [])
    .filter((it) => it.snippet?.channelId === channelId)
    .map((it) => it.id)
  console.log(LOG, 'filterOwnedVideoIds:ok', { owned: owned.length, total: videoIds.length })
  return owned
}

export async function setVideoThumbnail(videoId, pngBuffer, accessToken) {
  console.log(LOG, 'setVideoThumbnail:start', { videoId, bytes: pngBuffer?.length })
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
  console.log(LOG, 'setVideoThumbnail:response', {
    videoId,
    status: res.status,
    ok: res.ok,
    error: data?.error || null,
  })
  if (!res.ok) {
    const err = new Error(data?.error?.message || 'Thumbnail upload failed')
    err.status = res.status
    throw err
  }
  return data
}

/** Persist Google YouTube tokens + channel on the user. */
export async function saveYouTubeAuth(email, account) {
  console.log(LOG, 'saveYouTubeAuth:start', {
    email,
    provider: account?.provider,
    hasAccessToken: Boolean(account?.access_token),
    hasRefreshToken: Boolean(account?.refresh_token),
    scope: account?.scope || null,
    accessToken: mask(account?.access_token),
  })
  if (!email || !account?.access_token) {
    console.log(LOG, 'saveYouTubeAuth:skip-missing-email-or-token')
    return
  }
  await connectDB()
  const existing = await User.findOne({ email: email.toLowerCase() }).select(
    '+youtubeRefreshToken'
  )
  console.log(LOG, 'saveYouTubeAuth:user', {
    found: Boolean(existing),
    hadRefresh: Boolean(existing?.youtubeRefreshToken),
  })

  let channel = null
  try {
    channel = await fetchMineChannel(account.access_token)
  } catch (e) {
    console.log(LOG, 'saveYouTubeAuth:channel-fetch-failed', e.message)
  }

  const expiresAt = account.expires_at
    ? new Date(account.expires_at * 1000)
    : new Date(Date.now() + (account.expires_in || 3600) * 1000)

  const refreshPlain = account.refresh_token || openToken(existing?.youtubeRefreshToken)
  const updated = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    {
      $set: {
        youtubeAccessToken: sealToken(account.access_token),
        youtubeRefreshToken: sealToken(refreshPlain),
        youtubeTokenExpires: expiresAt,
        ...(channel
          ? { youtubeChannelId: channel.id, youtubeChannelTitle: channel.title }
          : {}),
      },
    },
    { upsert: false, new: true }
  )
  console.log(LOG, 'saveYouTubeAuth:saved', {
    updated: Boolean(updated),
    channelId: updated?.youtubeChannelId || channel?.id || null,
    channelTitle: updated?.youtubeChannelTitle || channel?.title || null,
    expiresAt,
  })
}

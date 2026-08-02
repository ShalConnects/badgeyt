/**
 * YouTube Data API v3 helpers — resolve channel + list videos over a view threshold.
 */

const API = 'https://www.googleapis.com/youtube/v3'
const cache = new Map()
const CACHE_TTL_MS = 6 * 60 * 60 * 1000
const CACHE_MAX = 200

function apiKey() {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) {
    const err = new Error('YOUTUBE_API_KEY is not configured')
    err.name = 'ValidationError'
    throw err
  }
  return key
}

async function yt(path, params) {
  const url = new URL(`${API}/${path}`)
  url.searchParams.set('key', apiKey())
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== '') url.searchParams.set(k, String(v))
  }
  const res = await fetch(url)
  const data = await res.json()
  if (!res.ok) {
    const err = new Error(data?.error?.message || `YouTube API ${res.status}`)
    err.name = res.status === 403 ? 'ValidationError' : 'Error'
    err.status = res.status
    throw err
  }
  return data
}

function cacheGet(key) {
  const hit = cache.get(key)
  if (!hit) return null
  if (Date.now() > hit.expires) {
    cache.delete(key)
    return null
  }
  return hit.value
}

function cacheSet(key, value) {
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value)
  cache.set(key, { value, expires: Date.now() + CACHE_TTL_MS })
}

/** Parse handle, channel ID, or YouTube URL into a lookup descriptor. */
export function parseChannelInput(raw) {
  const input = String(raw || '').trim()
  if (!input) {
    const err = new Error('Channel URL, handle, or ID is required')
    err.name = 'ValidationError'
    throw err
  }

  if (/^UC[\w-]{22}$/.test(input)) return { type: 'id', value: input }
  if (input.startsWith('@')) return { type: 'handle', value: input.slice(1) }

  try {
    const u = new URL(input.startsWith('http') ? input : `https://${input}`)
    if (!/youtube\.com|youtu\.be/.test(u.hostname)) {
      return { type: 'handle', value: input.replace(/^@/, '') }
    }
    const parts = u.pathname.split('/').filter(Boolean)
    if (parts[0] === 'channel' && parts[1]) return { type: 'id', value: parts[1] }
    if (parts[0] === 'c' && parts[1]) return { type: 'search', value: parts[1] }
    if (parts[0] === 'user' && parts[1]) return { type: 'search', value: parts[1] }
    if (parts[0]?.startsWith('@')) return { type: 'handle', value: parts[0].slice(1) }
    if (parts[0]) return { type: 'handle', value: parts[0].replace(/^@/, '') }
  } catch {
    /* treat as handle */
  }

  return { type: 'handle', value: input.replace(/^@/, '') }
}

function mapChannel(item) {
  return {
    id: item.id,
    title: item.snippet?.title || '',
    handle: item.snippet?.customUrl || '',
    description: item.snippet?.description || '',
    thumbnail:
      item.snippet?.thumbnails?.medium?.url ||
      item.snippet?.thumbnails?.default?.url ||
      '',
    uploadsPlaylistId: item.contentDetails?.relatedPlaylists?.uploads || '',
    subscriberCount: Number(item.statistics?.subscriberCount || 0),
    videoCount: Number(item.statistics?.videoCount || 0),
  }
}

export async function resolveChannel(input) {
  const parsed = parseChannelInput(input)
  const cacheKey = `ch:${parsed.type}:${parsed.value.toLowerCase()}`
  const cached = cacheGet(cacheKey)
  if (cached) return cached

  let item
  if (parsed.type === 'id') {
    const data = await yt('channels', {
      part: 'snippet,contentDetails,statistics',
      id: parsed.value,
    })
    item = data.items?.[0]
  } else if (parsed.type === 'handle') {
    const data = await yt('channels', {
      part: 'snippet,contentDetails,statistics',
      forHandle: parsed.value,
    })
    item = data.items?.[0]
  } else {
    const search = await yt('search', {
      part: 'snippet',
      type: 'channel',
      q: parsed.value,
      maxResults: 1,
    })
    const id = search.items?.[0]?.snippet?.channelId || search.items?.[0]?.id?.channelId
    if (id) {
      const data = await yt('channels', {
        part: 'snippet,contentDetails,statistics',
        id,
      })
      item = data.items?.[0]
    }
  }

  if (!item) {
    const err = new Error('Channel not found')
    err.name = 'ValidationError'
    throw err
  }

  const channel = mapChannel(item)
  cacheSet(cacheKey, channel)
  return channel
}

async function fetchPlaylistVideoIds(playlistId, { limit = 150, pageToken } = {}) {
  const ids = []
  let token = pageToken || undefined
  while (ids.length < limit) {
    const data = await yt('playlistItems', {
      part: 'contentDetails',
      playlistId,
      maxResults: Math.min(50, limit - ids.length),
      pageToken: token,
    })
    for (const it of data.items || []) {
      const id = it.contentDetails?.videoId
      if (id) ids.push(id)
    }
    token = data.nextPageToken
    if (!token) break
  }
  return { ids, nextPageToken: token || null }
}

async function fetchVideoStats(ids) {
  const out = []
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50)
    const data = await yt('videos', {
      part: 'snippet,statistics,contentDetails',
      id: chunk.join(','),
    })
    for (const it of data.items || []) {
      out.push({
        id: it.id,
        title: it.snippet?.title || '',
        publishedAt: it.snippet?.publishedAt || '',
        thumbnail:
          it.snippet?.thumbnails?.maxres?.url ||
          it.snippet?.thumbnails?.high?.url ||
          it.snippet?.thumbnails?.medium?.url ||
          '',
        viewCount: Number(it.statistics?.viewCount || 0),
        duration: it.contentDetails?.duration || '',
      })
    }
  }
  return out
}

/**
 * List channel videos with viewCount >= minViews (newest-first upload playlist).
 * Pass pageToken from a prior response.nextPageToken to scan the next batch.
 */
export async function listVideosOverThreshold({
  channelId,
  minViews = 100_000,
  limit = 150,
  pageToken,
}) {
  const cacheKey = `vid:${channelId}:${minViews}:${limit}:${pageToken || ''}`
  const cached = cacheGet(cacheKey)
  if (cached) return { ...cached, cached: true }

  const channel = await resolveChannel(channelId)
  if (!channel.uploadsPlaylistId) {
    const err = new Error('Uploads playlist not available for this channel')
    err.name = 'ValidationError'
    throw err
  }

  const { ids, nextPageToken } = await fetchPlaylistVideoIds(channel.uploadsPlaylistId, {
    limit,
    pageToken,
  })
  const videos = (await fetchVideoStats(ids))
    .filter((v) => v.viewCount >= minViews)
    .sort((a, b) => b.viewCount - a.viewCount)

  const result = {
    channel,
    videos,
    scanned: ids.length,
    minViews,
    nextPageToken,
    cached: false,
  }
  cacheSet(cacheKey, result)
  return result
}

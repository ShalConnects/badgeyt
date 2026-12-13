/**
 * Guest (pre-auth / free) export history — same shape as cloud projects.
 * Pro sync goes through libs/projects.js on top of these helpers.
 */

const KEY = 'yt-guest-projects'

function readAll() {
  if (typeof window === 'undefined') return {}
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}

function writeAll(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* storage full / blocked — history just isn't saved */
  }
}

export function getGuestProject(channelId) {
  if (!channelId) return null
  return readAll()[channelId] || null
}

/** Merge exported videos + last badge prefs for a channel. */
export function recordGuestExports({
  channelId,
  channelTitle,
  channelThumb,
  minViews,
  badgeId,
  locale,
  offset,
  scale,
  rotate = 0,
  videos,
}) {
  if (!channelId || !videos?.length) return getGuestProject(channelId)

  const all = readAll()
  const prev = all[channelId] || { channelId, exports: {} }
  const exports = { ...prev.exports }
  const now = Date.now()

  for (const v of videos) {
    exports[v.id] = {
      videoId: v.id,
      title: v.title,
      viewCount: v.viewCount,
      thumbnailUrl: v.thumbnail,
      badgeId,
      locale,
      offset,
      scale,
      rotate,
      updatedAt: now,
    }
  }

  all[channelId] = {
    channelId,
    channelTitle: channelTitle || prev.channelTitle,
    channelThumb: channelThumb || prev.channelThumb,
    minViews,
    badgeId,
    locale,
    badgeConfig: { offset, scale, rotate },
    exports,
    updatedAt: now,
  }
  writeAll(all)
  return all[channelId]
}

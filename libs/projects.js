/**
 * Project persistence facade: localStorage for everyone, cloud upsert for Pro.
 * App shape matches guest-projects (exports map + badge prefs).
 */
import { getGuestProject, recordGuestExports } from '@/libs/guest-projects'

function ts(value) {
  if (value == null) return 0
  const n = value instanceof Date ? value.getTime() : new Date(value).getTime()
  return Number.isFinite(n) ? n : 0
}

function fromCloud(row) {
  if (!row) return null
  const cfg = row.badgeConfig || {}
  const exports = {}
  for (const v of row.selectedVideos || []) {
    if (!v?.videoId) continue
    exports[v.videoId] = {
      videoId: v.videoId,
      title: v.title,
      viewCount: v.viewCount,
      thumbnailUrl: v.thumbnailUrl,
      badgeId: v.badgeId || row.badgeId,
      locale: v.locale || cfg.locale || 'en',
      offset: v.offset ?? cfg.offset,
      scale: v.scale ?? cfg.scale ?? 1,
      rotate: v.rotate ?? cfg.rotate ?? 0,
      updatedAt: v.updatedAt,
    }
  }
  return {
    channelId: row.channelId,
    channelTitle: row.channelTitle,
    channelThumb: row.channelThumb,
    minViews: row.minViews,
    badgeId: row.badgeId,
    locale: cfg.locale || 'en',
    badgeConfig: cfg,
    exports,
    updatedAt: row.updatedAt,
  }
}

function toCloudBody(project) {
  const thumb = project.channelThumb
  const selectedVideos = Object.values(project.exports || {})
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .slice(0, 50)
    .map((e) => ({
      videoId: e.videoId,
      title: e.title,
      viewCount: e.viewCount,
      thumbnailUrl: e.thumbnailUrl,
      badgeId: e.badgeId,
      locale: e.locale,
      offset: e.offset,
      scale: e.scale,
      rotate: e.rotate,
      updatedAt: e.updatedAt,
    }))

  return {
    channelId: project.channelId,
    channelTitle: project.channelTitle,
    ...(typeof thumb === 'string' && /^https?:\/\//i.test(thumb) ? { channelThumb: thumb } : {}),
    minViews: project.minViews,
    badgeId: project.badgeId,
    locale: project.locale || 'en',
    badgeConfig: {
      position: project.badgeConfig?.position || 'br',
      offset: project.badgeConfig?.offset,
      scale: project.badgeConfig?.scale ?? 1,
      rotate: project.badgeConfig?.rotate ?? 0,
      bottomText: project.badgeConfig?.bottomText || 'VIEWS',
      locale: project.locale || 'en',
    },
    selectedVideos,
  }
}

async function postCloud(project) {
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toCloudBody(project)),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || 'Cloud save failed')
  }
}

export async function loadProject(channelId, { cloud = false } = {}) {
  if (!channelId) return null
  const local = getGuestProject(channelId)
  if (!cloud) return local
  try {
    const res = await fetch(`/api/projects?channelId=${encodeURIComponent(channelId)}`)
    if (!res.ok) return local
    const { project } = await res.json()
    const remote = fromCloud(project)
    if (!remote) return local
    if (!local) return remote
    // Newer local (e.g. failed sync) wins and heals cloud
    if (ts(local.updatedAt) > ts(remote.updatedAt)) {
      void postCloud(local).catch(() => {})
      return local
    }
    return remote
  } catch {
    return local
  }
}

/** Merge exports locally; Pro also upserts to /api/projects. Throws if cloud POST fails (local still saved). */
export async function rememberProjectExports(args, { cloud = false } = {}) {
  const local = recordGuestExports(args)
  if (!cloud || !local) return local
  try {
    await postCloud(local)
  } catch (err) {
    err.local = local
    throw err
  }
  return local
}

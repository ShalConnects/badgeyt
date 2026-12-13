'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { signIn, useSession } from 'next-auth/react'
import {
  BADGES,
  BADGE_ACCENTS,
  THRESHOLDS,
  POSITIONS,
  PLACE_MODES,
  BATCH_PREVIEW_MAX,
  EXPORT_ZIP_MAX,
  YOUTUBE_PUSH_MAX,
  formatViews,
  badgeDataUrl,
  positionPreset,
  cornerForOffset,
  DEFAULT_CORNER,
  YT_UI_ZONES,
  clampOffset,
  resolveOffset,
  isOffsetPreset,
  placePayload,
  DEFAULT_FONT_ID,
  DEFAULT_ACCENT_ID,
  ensureBadgeFonts,
  normalizeBadgeId,
} from '@/libs/badges'
import { milestoneParts } from '@/libs/locales'
import {
  COLOR_MODES,
  SWATCH_KEYS,
  colorPayload,
  themeForColorMode,
} from '@/libs/badge-theme'
import { loadProject, rememberProjectExports } from '@/libs/projects'
import Modal from '@/components/Modal'
import Toast from '@/components/Toast'
import BetterIcon from '@/components/BetterIcon'
import BadgeStage from '@/components/thumbnails/BadgeStage'
import TextFontModal from '@/components/thumbnails/TextFontModal'
import Link from 'next/link'
import { FREE_PNG_LIFETIME } from '@/config/plans'
import { appConfig } from '@/config/app'

const STEPS = ['Channel', 'Scan', 'Compose', 'Done']
const inputClass =
  'w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'
const btnClass = 'btn-primary disabled:opacity-50'
const outlineClass =
  'inline-flex items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50'
const panelClass = 'rounded-lg border border-border bg-card p-4 sm:p-6'
const chipClass =
  'inline-flex h-7 items-center justify-center rounded-md border px-2.5 text-xs font-medium leading-none transition-colors'
const chipOn = (on) =>
  `${chipClass} ${on ? 'border-primary bg-primary/10 text-foreground' : 'border-border bg-background hover:bg-muted'}`

/** Compose badge defaults — single source for init / dirty / reset. */
const BADGE_DEFAULTS = {
  fontId: DEFAULT_FONT_ID,
  accentId: DEFAULT_ACCENT_ID,
  scale: 1,
  rotate: 0,
  placeMode: 'fixed',
  corner: DEFAULT_CORNER,
}

async function api(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const type = res.headers.get('content-type') || ''
  if (type.includes('application/json')) {
    const data = await res.json()
    if (!res.ok) throw new Error(
      (typeof data.details === 'string' && data.details) ||
        data.error ||
        data.message ||
        'Request failed'
    )
    return data
  }
  if (!res.ok) throw new Error('Request failed')
  return res.blob()
}

function downloadBlob(blob, filename) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

function idsOf(list) {
  return new Set(list.map((v) => v.id))
}

function mergeById(prev, next) {
  const seen = new Set(prev.map((v) => v.id))
  return [...prev, ...next.filter((v) => !seen.has(v.id))]
}

export default function ThumbnailWizard() {
  const { data: session, status: authStatus } = useSession()
  const [step, setStep] = useState(0)
  const [query, setQuery] = useState('')
  const [channel, setChannel] = useState(null)
  const [minViews, setMinViews] = useState(100_000)
  const [videos, setVideos] = useState([])
  const [scanned, setScanned] = useState(0)
  const [pageToken, setPageToken] = useState(null)
  const [selected, setSelected] = useState(() => new Set())
  const [badgeId, setBadgeId] = useState('seal')
  const [fontId, setFontId] = useState(BADGE_DEFAULTS.fontId)
  const [accentId, setAccentId] = useState(BADGE_DEFAULTS.accentId)
  const [fieldFonts, setFieldFonts] = useState({})
  const [locale, setLocale] = useState('en')
  const [offset, setOffset] = useState(() =>
    positionPreset(BADGE_DEFAULTS.corner, 'seal', BADGE_DEFAULTS.scale)
  )
  const [scale, setScale] = useState(BADGE_DEFAULTS.scale)
  const [rotate, setRotate] = useState(BADGE_DEFAULTS.rotate)
  const [colorMode, setColorMode] = useState('tier')
  const [customTheme, setCustomTheme] = useState(null)
  const [placeMode, setPlaceMode] = useState(BADGE_DEFAULTS.placeMode)
  const [textOverride, setTextOverride] = useState(null)
  const [matchedTheme, setMatchedTheme] = useState(null)
  const themeCache = useRef(new Map())
  const [previewId, setPreviewId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [exportsMap, setExportsMap] = useState({})
  const [batchPreview, setBatchPreview] = useState(null)
  const [textFontOpen, setTextFontOpen] = useState(false)
  const [fontsReady, setFontsReady] = useState(0)
  const [toast, setToast] = useState({ open: false, message: '', tone: 'success' })
  const [entitlement, setEntitlement] = useState(null)

  const isPro = Boolean(entitlement?.hasAccess ?? session?.user?.hasAccess)
  const pngRemaining = isPro ? null : (entitlement?.pngRemaining ?? FREE_PNG_LIFETIME)
  const wasProRef = useRef(isPro)

  const selectedList = useMemo(
    () => videos.filter((v) => selected.has(v.id)),
    [videos, selected]
  )
  const allSelected = videos.length > 0 && selected.size === videos.length
  const zipOverLimit = selectedList.length > EXPORT_ZIP_MAX
  const pushList = selectedList.slice(0, YOUTUBE_PUSH_MAX)
  const ytConnected = Boolean(session?.user?.youtubeConnected)
  const ytChannelId = session?.user?.youtubeChannelId || null
  const ytChannelTitle = session?.user?.youtubeChannelTitle || null
  const ownedBootstrapped = useRef(null)
  const previewVideo =
    selectedList.find((v) => v.id === previewId) || selectedList[0] || null

  function partsFor(video) {
    const base = milestoneParts(video?.viewCount, locale)
    if (!textOverride) return base
    const out = { ...base }
    for (const key of ['topText', 'number', 'unit', 'bottomText']) {
      const v = textOverride[key]
      // an empty label pill is allowed (number-only badge); other fields keep the default
      if (v != null && (key === 'bottomText' || String(v).trim() !== '')) out[key] = v
    }
    return out
  }

  const previewParts = previewVideo ? partsFor(previewVideo) : null
  const activeTheme = themeForColorMode(colorMode, matchedTheme, customTheme, previewParts)
  const [showSafe, setShowSafe] = useState(true)

  useEffect(() => {
    if (colorMode !== 'match') return
    const url = previewVideo?.thumbnail
    if (!url) return
    const cached = themeCache.current.get(url)
    if (cached) {
      setMatchedTheme(cached)
      return
    }
    let alive = true
    fetch('/api/badge-theme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ thumbnailUrl: url }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!alive || !data?.theme) return
        themeCache.current.set(url, data.theme)
        setMatchedTheme(data.theme)
      })
      .catch(() => {
        if (alive) setMatchedTheme(null)
      })
    return () => {
      alive = false
    }
  }, [previewVideo?.thumbnail, colorMode])

  useEffect(() => {
    if (step !== 2 && !textFontOpen) return
    let alive = true
    const ids = textFontOpen
      ? undefined
      : [fontId, ...Object.values(fieldFonts), locale === 'bn' ? 'bengali' : null]
    ensureBadgeFonts(ids).then(() => {
      if (alive) setFontsReady((n) => n + 1)
    })
    return () => {
      alive = false
    }
  }, [step, textFontOpen, fontId, fieldFonts, locale])

  useEffect(() => {
    if (authStatus !== 'authenticated') {
      setEntitlement(null)
      return
    }
    let cancelled = false
    fetch('/api/account/entitlement')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data) setEntitlement(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [authStatus])

  // After Free → Pro, reload current channel from cloud once
  useEffect(() => {
    const upgraded = isPro && !wasProRef.current
    wasProRef.current = isPro
    if (upgraded && channel?.id) void loadProjectIntoUi(channel.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on Pro flip
  }, [isPro])

  function selectAll(on) {
    setSelected(on ? idsOf(videos) : new Set())
  }

  function applyOffset(next, id = badgeId, s = scale) {
    setOffset(clampOffset(next, id, s))
  }

  const badgeDirty =
    scale !== BADGE_DEFAULTS.scale ||
    rotate !== BADGE_DEFAULTS.rotate ||
    fontId !== BADGE_DEFAULTS.fontId ||
    accentId !== BADGE_DEFAULTS.accentId ||
    placeMode !== BADGE_DEFAULTS.placeMode ||
    Object.keys(fieldFonts).length > 0 ||
    Boolean(textOverride) ||
    !isOffsetPreset(offset, BADGE_DEFAULTS.corner, badgeId, scale)

  function resetBadge() {
    const { fontId: f, accentId: a, scale: s, rotate: r, placeMode: p, corner } = BADGE_DEFAULTS
    setFontId(f)
    setAccentId(a)
    setFieldFonts({})
    setTextOverride(null)
    setScale(s)
    setRotate(r)
    setPlaceMode(p)
    setOffset(positionPreset(corner, badgeId, s))
  }

  function patchText(key, value) {
    setTextOverride((prev) => {
      const next = { ...(prev || {}) }
      // an empty label pill is a valid choice (number-only badge); other fields fall back to default
      if (key === 'bottomText' || String(value).trim()) next[key] = value
      else delete next[key]
      return Object.keys(next).length ? next : null
    })
  }

  function patchSwatch(key, value) {
    setCustomTheme({ ...activeTheme, [key]: value })
    setColorMode('custom')
  }

  function fontsPayload() {
    return {
      fontId,
      fonts: {
        top: fieldFonts.top || fontId,
        number: fieldFonts.number || fontId,
        unit: fieldFonts.unit || fontId,
        bottom: fieldFonts.bottom || fontId,
      },
    }
  }

  function badgeSrcFor(parts, at = offset) {
    void fontsReady
    return badgeDataUrl({
      badgeId,
      corner: cornerForOffset(at, badgeId, scale),
      topText: parts.topText,
      bottomText: parts.bottomText,
      number: parts.number,
      unit: parts.unit,
      theme: themeForColorMode(colorMode, matchedTheme, customTheme, parts),
      locale,
      accentId,
      ...fontsPayload(),
    })
  }

  async function loadOwnedChannel(channelId = ytChannelId) {
    if (!channelId) return
    setBusy(true)
    setError('')
    try {
      const { channel: ch } = await api('/api/youtube/channel', { query: channelId })
      setChannel(ch)
      setQuery(ch.handle ? `@${String(ch.handle).replace(/^@/, '')}` : ch.id)
      setVideos([])
      setScanned(0)
      setPageToken(null)
      setSelected(new Set())
      await loadProjectIntoUi(ch.id)
      setStep(1)
      ownedBootstrapped.current = channelId
    } catch (e) {
      setError(e.message)
      ownedBootstrapped.current = null
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (authStatus !== 'authenticated' || !ytConnected || !ytChannelId) return
    if (channel?.id === ytChannelId || ownedBootstrapped.current === ytChannelId) return
    loadOwnedChannel(ytChannelId)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bootstrap once per connected channel
  }, [authStatus, ytConnected, ytChannelId])

  async function loadProjectIntoUi(channelId) {
    const p = await loadProject(channelId, { cloud: isPro })
    setExportsMap(p?.exports || {})
    if (!p) return
    const id = p.badgeId || 'seal'
    const s = p.badgeConfig?.scale ?? p.exports?.[Object.keys(p.exports || {})[0]]?.scale ?? 1
    if (p.badgeId) setBadgeId(normalizeBadgeId(p.badgeId))
    if (p.locale) setLocale(p.locale)
    if (p.badgeConfig?.scale != null) setScale(p.badgeConfig.scale)
    if (p.badgeConfig?.rotate != null) setRotate(p.badgeConfig.rotate)
    if (p.minViews != null) setMinViews(p.minViews)
    setOffset(
      resolveOffset(p.badgeConfig?.offset ?? p.badgeConfig?.position ?? 'br', id, s)
    )
  }

  async function rememberExports(list) {
    if (!channel || !list.length) return
    try {
      const p = await rememberProjectExports(
        {
          channelId: channel.id,
          channelTitle: channel.title,
          channelThumb: channel.thumbnail,
          minViews,
          badgeId,
          locale,
          offset,
          scale,
          rotate,
          videos: list,
        },
        { cloud: isPro }
      )
      setExportsMap(p?.exports || {})
    } catch (e) {
      setExportsMap(e.local?.exports || {})
      showToast(e.message || 'Cloud save failed', 'error')
    }
  }

  function editExport(videoId) {
    const rec = exportsMap[videoId]
    if (!rec) return
    const id = normalizeBadgeId(rec.badgeId || 'seal')
    const s = rec.scale ?? 1
    setBadgeId(id)
    setLocale(rec.locale || 'en')
    setScale(s)
    setRotate(rec.rotate ?? 0)
    setOffset(resolveOffset(rec.offset ?? rec.position ?? 'br', id, s))
    setPreviewId(videoId)
    setSelected(new Set([videoId]))
  }

  async function resolve() {
    setBusy(true)
    setError('')
    try {
      const { channel: ch } = await api('/api/youtube/channel', { query })
      setChannel(ch)
      setVideos([])
      setScanned(0)
      setPageToken(null)
      setSelected(new Set())
      await loadProjectIntoUi(ch.id)
      setStep(1)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function scan({ append = false } = {}) {
    if (!channel || (append && !pageToken)) return
    setBusy(true)
    setError('')
    try {
      const data = await api('/api/youtube/videos', {
        channelId: channel.id,
        minViews,
        limit: EXPORT_ZIP_MAX,
        ...(append ? { pageToken } : {}),
      })
      const list = data.videos || []
      setChannel(data.channel || channel)
      setPageToken(data.nextPageToken || null)
      setScanned((n) => (append ? n : 0) + (data.scanned || 0))

      if (append) {
        setVideos((prev) => mergeById(prev, list))
        setSelected((prev) => {
          const next = new Set(prev)
          for (const v of list) {
            if (next.size >= EXPORT_ZIP_MAX) break
            next.add(v.id)
          }
          return next
        })
        if (!list.length && !data.nextPageToken) {
          setError(`No more videos over ${formatViews(minViews)}.`)
        }
      } else {
        setVideos(list)
        setSelected(idsOf(list))
        setPreviewId(list[0]?.id || null)
        if (!list.length && !data.nextPageToken) {
          setError(`No videos over ${formatViews(minViews)} in the last ${data.scanned} uploads.`)
        } else {
          if (!list.length) setError(`None over ${formatViews(minViews)} in this batch — try Load more.`)
          setStep(2)
        }
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
        setPreviewId((cur) => {
          if (cur !== id) return cur
          const rest = [...next]
          return rest[0] || null
        })
      } else {
        next.add(id)
        setPreviewId(id)
      }
      return next
    })
  }

  async function downloadOne(video) {
    if (authStatus !== 'authenticated') {
      signIn('google', { callbackUrl: '/tool' })
      return
    }
    if (!isPro && pngRemaining === 0) {
      setError(`Free plan includes ${FREE_PNG_LIFETIME} PNG exports (lifetime). Upgrade to Pro.`)
      return
    }
    setBusy(true)
    setError('')
    try {
      const p = partsFor(video)
      const blob = await api('/api/compose', {
        thumbnailUrl: video.thumbnail,
        videoId: video.id,
        badgeId,
        topText: p.topText,
        bottomText: p.bottomText,
        number: p.number,
        unit: p.unit,
        offset,
        scale,
        rotate,
        ...colorPayload(colorMode, matchedTheme, customTheme),
        locale,
        accentId,
        ...fontsPayload(),
        fileName: video.title,
      })
      downloadBlob(blob, `${video.id}.png`)
      await rememberExports([video])
      showToast('Downloaded preview PNG')
      const ent = await fetch('/api/account/entitlement').then((r) => (r.ok ? r.json() : null))
      if (ent) setEntitlement(ent)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  function exportItem(v, place) {
    const p = partsFor(v)
    return {
      videoId: v.id,
      title: v.title,
      thumbnailUrl: v.thumbnail,
      topText: p.topText,
      number: p.number,
      unit: p.unit,
      ...(place ? { offset: place } : {}),
    }
  }

  function batchBody(items) {
    return {
      badgeId,
      bottomText: partsFor(previewVideo || { viewCount: 0 }).bottomText,
      offset,
      scale,
      rotate,
      ...colorPayload(colorMode, matchedTheme, customTheme),
      ...placePayload(placeMode),
      locale,
      accentId,
      ...fontsPayload(),
      items,
    }
  }

  function setBatchOffset(videoId, next) {
    setBatchPreview((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        previews: prev.previews.map((p) =>
          p.videoId === videoId ? { ...p, offset: next } : p
        ),
      }
    })
  }

  function connectYouTube() {
    signIn('google', { callbackUrl: typeof window !== 'undefined' ? window.location.href : '/tool' })
  }

  function showToast(message, tone = 'success') {
    setToast({ open: true, message, tone })
  }

  async function openBatchPreview(mode) {
    const list = mode === 'push' ? pushList : selectedList
    if (!isPro) {
      setError(mode === 'push' ? 'YouTube push is a Pro feature. Upgrade to unlock.' : 'Batch ZIP is a Pro feature. Upgrade to unlock.')
      return
    }
    if (!list.length || (mode === 'zip' && zipOverLimit)) return

    const head = list.slice(0, BATCH_PREVIEW_MAX)
    const overflow = list.slice(BATCH_PREVIEW_MAX)
    setError('')
    setBatchPreview({ mode, loading: true, previews: [], approved: new Set(), overflow })
    try {
      const data = await api('/api/export/batch-preview', batchBody(head.map((v) => exportItem(v))))
      const approved = new Set(data.previews.map((p) => p.videoId))
      setBatchPreview({ mode, loading: false, previews: data.previews, approved, overflow })
    } catch (e) {
      setBatchPreview(null)
      setError(e.message)
      showToast(e.message, 'error')
    }
  }

  function togglePreviewApproved(videoId) {
    setBatchPreview((prev) => {
      if (!prev) return prev
      const approved = new Set(prev.approved)
      if (approved.has(videoId)) approved.delete(videoId)
      else approved.add(videoId)
      return { ...prev, approved }
    })
  }

  async function confirmBatchPreview() {
    if (!batchPreview || batchPreview.loading) return
    const { mode, previews, approved, overflow } = batchPreview
    const byId = new Map((mode === 'push' ? pushList : selectedList).map((v) => [v.id, v]))
    const items = [
      ...previews
        .filter((p) => approved.has(p.videoId) && byId.has(p.videoId))
        .map((p) => exportItem(byId.get(p.videoId), p.offset)),
      ...overflow.map((v) => exportItem(v)),
    ]
    if (!items.length) return

    setBatchPreview(null)
    setBusy(true)
    setError('')
    try {
      if (mode === 'zip') {
        const blob = await api('/api/export/zip', batchBody(items))
        downloadBlob(blob, appConfig.exportZipName)
        await rememberExports(items.map((i) => byId.get(i.videoId)).filter(Boolean))
        showToast(`Downloaded ZIP with ${items.length} thumbnail${items.length === 1 ? '' : 's'}`)
        setStep(3)
      } else {
        const data = await api('/api/youtube/push', batchBody(items))
        await rememberExports(pushList.filter((v) => data.results?.some((r) => r.videoId === v.id && r.ok)))
        const fail = data.failed || 0
        const pushed = data.pushed || 0
        if (fail) {
          setError(`Pushed ${pushed}, failed ${fail}. Only videos on your connected channel can be updated.`)
          showToast(`Pushed ${pushed}, failed ${fail}`, 'error')
        } else {
          showToast(
            `Pushed ${pushed} thumbnail${pushed === 1 ? '' : 's'}${
              session?.user?.youtubeChannelTitle ? ` to ${session.user.youtubeChannelTitle}` : ''
            }. Refresh YouTube Studio if it looks unchanged.`
          )
          setStep(3)
        }
      }
    } catch (e) {
      setError(e.message)
      showToast(e.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-8">
      {authStatus === 'authenticated' && (
        <div className="rounded-md border border-border bg-secondary px-4 py-2.5 text-sm">
          Signed in as <span className="font-medium">{session?.user?.email || 'account'}</span>
          {ytConnected ? (
            <span className="text-muted-foreground">
              {' '}
              · YouTube: {session?.user?.youtubeChannelTitle || session?.user?.youtubeChannelId}
            </span>
          ) : (
            <span className="text-muted-foreground">
              {' '}
              · YouTube channel not linked yet — use Connect YouTube below (grant channel access)
            </span>
          )}
          {!isPro && (
            <span className="text-muted-foreground">
              {' '}
              · Free PNGs left:{' '}
              <span className="font-medium text-foreground">{pngRemaining ?? FREE_PNG_LIFETIME}</span>
              /{FREE_PNG_LIFETIME}{' '}
              <Link href="/#pricing" className="font-medium text-primary hover:underline">
                Upgrade
              </Link>
            </span>
          )}
        </div>
      )}
      {authStatus === 'unauthenticated' && (
        <div className="rounded-md border border-border bg-secondary px-4 py-2.5 text-sm text-muted-foreground">
          Sign in to export PNGs ({FREE_PNG_LIFETIME} free lifetime).{' '}
          <button
            type="button"
            className="font-medium text-primary hover:underline"
            onClick={() => signIn('google', { callbackUrl: '/tool' })}
          >
            Sign in
          </button>
        </div>
      )}
      <ol className="flex flex-wrap gap-2">
        {STEPS.map((label, i) => {
          const active = i === step
          const done = i < step
          return (
            <li key={label}>
              <button
                type="button"
                onClick={() => i <= step && setStep(i)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : done
                      ? 'border-border bg-background text-foreground hover:border-primary/40'
                      : 'border-transparent text-muted-foreground'
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] tabular-nums ${
                    active
                      ? 'bg-primary-foreground/20'
                      : done
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted'
                  }`}
                >
                  {i + 1}
                </span>
                {label}
              </button>
            </li>
          )
        })}
      </ol>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      {step === 0 && (
        <section className={`${panelClass} space-y-4`}>
          <h2 className="text-lg font-semibold">Connect channel</h2>
          {ytConnected && ytChannelId ? (
            <div className="space-y-3 rounded-md border border-border bg-muted/30 p-4">
              <p className="text-sm">
                Your YouTube account is linked as{' '}
                <span className="font-medium">{ytChannelTitle || ytChannelId}</span>.
              </p>
              <button
                type="button"
                className={btnClass}
                disabled={busy}
                onClick={() => loadOwnedChannel(ytChannelId)}
              >
                {busy ? 'Loading…' : 'Continue with my channel'}
              </button>
              <p className="text-xs text-muted-foreground">
                Or paste any other channel below to scan (push still only works on videos you own).
              </p>
            </div>
          ) : authStatus === 'authenticated' ? (
            <p className="text-sm text-muted-foreground">
              YouTube doesn&apos;t expose channels by email. Connect YouTube on the Compose step (or
              header Sign in) so we can load the channel for this Google account.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Paste a channel URL, @handle, or channel ID. Sign in with Google to use your own
              channel and push thumbnails.
            </p>
          )}
          <input
            className={inputClass}
            placeholder="https://youtube.com/@channel or @handle"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && resolve()}
          />
          <button type="button" className={btnClass} disabled={busy || !query.trim()} onClick={resolve}>
            {busy ? 'Looking up…' : 'Find channel'}
          </button>
        </section>
      )}

      {step === 1 && channel && (
        <section className={`${panelClass} space-y-4`}>
          <h2 className="text-lg font-semibold">Scan channel</h2>
          <div className="flex items-center gap-4">
            {channel.thumbnail && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={channel.thumbnail} alt="" className="h-14 w-14 rounded-full object-cover" />
            )}
            <div>
              <p className="font-semibold">{channel.title}</p>
              <p className="text-sm text-muted-foreground">
                {channel.handle || channel.id} · {formatViews(channel.subscriberCount)} subs ·{' '}
                {formatViews(channel.videoCount)} videos
              </p>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Minimum views</label>
            <p className="mt-0.5 text-sm text-muted-foreground">
              We’ll list uploads at or above this floor, then you stamp badges.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {THRESHOLDS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={`${outlineClass} ${minViews === t.value ? 'ring-2 ring-primary' : ''}`}
                  onClick={() => setMinViews(t.value)}
                >
                  {t.label}+
                </button>
              ))}
            </div>
            <input
              type="number"
              className={`${inputClass} mt-3 max-w-xs`}
              value={minViews}
              min={0}
              onChange={(e) => setMinViews(Number(e.target.value) || 0)}
            />
          </div>
          <div className="flex gap-2">
            <button type="button" className={outlineClass} onClick={() => setStep(0)}>
              Back
            </button>
            <button type="button" className={btnClass} disabled={busy} onClick={scan}>
              {busy ? 'Scanning…' : 'Scan videos'}
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-6">
          <div className={`${panelClass} space-y-3`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {videos.length} videos over {formatViews(minViews)}
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    (scanned {scanned})
                  </span>
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Click a thumbnail to include or exclude it from the ZIP.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`${chipClass} tabular-nums ${
                    selected.size
                      ? 'border-primary/20 bg-primary/10 text-primary'
                      : 'border-transparent bg-muted text-muted-foreground'
                  }`}
                >
                  {selected.size}/{videos.length} selected
                </span>
                <button
                  type="button"
                  className={`${chipClass} border-border bg-background transition-colors hover:bg-muted disabled:opacity-50`}
                  disabled={!videos.length}
                  onClick={() => selectAll(!allSelected)}
                >
                  {allSelected ? 'Clear' : 'Select all'}
                </button>
                {pageToken && (
                  <button
                    type="button"
                    className={`${chipClass} border-border bg-background transition-colors hover:bg-muted disabled:opacity-50`}
                    disabled={busy}
                    onClick={() => scan({ append: true })}
                  >
                    {busy ? 'Loading…' : 'Load more'}
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[28rem] overflow-y-auto p-1">
              {videos.map((v) => {
                const on = selected.has(v.id)
                const done = Boolean(exportsMap[v.id])
                return (
                  <div
                    key={v.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={on}
                    onClick={() => toggle(v.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        toggle(v.id)
                      }
                    }}
                    className={`group relative cursor-pointer text-left overflow-hidden rounded-lg border-2 transition-colors ${
                      on ? 'border-primary' : 'border-transparent hover:border-foreground/20'
                    }`}
                  >
                    <span
                      className={`absolute top-2 left-2 z-10 flex h-5 w-5 items-center justify-center rounded border text-[10px] font-bold ${
                        on
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-white/80 bg-black/40 text-transparent group-hover:text-white/70'
                      }`}
                      aria-hidden
                    >
                      ✓
                    </span>
                    {done && (
                      <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
                        <span className="rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                          Done
                        </span>
                        <button
                          type="button"
                          className="rounded bg-white/95 px-1.5 py-0.5 text-[10px] font-medium hover:bg-white"
                          onClick={(e) => {
                            e.stopPropagation()
                            editExport(v.id)
                          }}
                        >
                          Edit
                        </button>
                      </div>
                    )}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={v.thumbnail} alt="" className="aspect-video w-full object-cover" />
                    <div className="p-2">
                      <p className="text-sm font-medium line-clamp-2">{v.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatViews(v.viewCount)} views</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className={`${panelClass} space-y-4`}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">Badge</h3>
                {badgeDirty ? (
                  <button
                    type="button"
                    className={`${outlineClass} h-7 px-2.5 text-xs`}
                    onClick={resetBadge}
                  >
                    Reset badge
                  </button>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {BADGES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className={chipOn(normalizeBadgeId(badgeId) === b.id)}
                    onClick={() => {
                      setBadgeId(b.id)
                      applyOffset(offset, b.id, scale)
                    }}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
              <div>
                <label className="text-sm">Accent</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {BADGE_ACCENTS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      className={chipOn(accentId === a.id)}
                      onClick={() => setAccentId(a.id)}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className={`${outlineClass} w-full justify-between gap-3`}
                disabled={!previewParts}
                onClick={() => setTextFontOpen(true)}
              >
                <span className="inline-flex items-center gap-2">
                  <BetterIcon name="palette" className="h-4 w-4 text-primary" aria-hidden />
                  <span className="text-left">
                    <span className="block text-sm font-medium">Text & font</span>
                    <span className="block text-xs font-normal text-muted-foreground">
                      Edit copy and typeface
                    </span>
                  </span>
                </span>
                <BetterIcon name="arrow-right" className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              </button>
              <div>
                <label className="text-sm">Colors</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {COLOR_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={chipOn(colorMode === m.id)}
                      onClick={() => {
                        if (m.id === 'custom' && !customTheme) setCustomTheme({ ...activeTheme })
                        setColorMode(m.id)
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {SWATCH_KEYS.map((k) => (
                    <label
                      key={k}
                      className="relative h-5 w-5 cursor-pointer overflow-hidden rounded-full border border-border"
                      title={`Edit ${k}`}
                    >
                      <span
                        className="absolute inset-0"
                        style={{ background: activeTheme[k] }}
                        aria-hidden
                      />
                      <input
                        type="color"
                        className="absolute inset-0 cursor-pointer opacity-0"
                        value={/^#[0-9A-Fa-f]{6}$/.test(activeTheme[k]) ? activeTheme[k] : '#000000'}
                        onChange={(e) => patchSwatch(k, e.target.value)}
                        aria-label={`Badge ${k} color`}
                      />
                    </label>
                  ))}
                  <span className="text-xs text-muted-foreground">
                    {colorMode === 'match'
                      ? 'From thumbnail — click to customize'
                      : colorMode === 'tier'
                        ? 'Colour follows the milestone (100K blue, 1M gold…)'
                        : COLOR_MODES.find((m) => m.id === colorMode)?.label}
                  </span>
                </div>
              </div>
              <div>
                <div className="inline-flex items-center gap-1 text-sm">
                  <span>Place</span>
                  <span className="group relative inline-flex">
                    <button
                      type="button"
                      className="inline-flex text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus-visible:text-foreground"
                      aria-label="About Place"
                      aria-describedby="place-info-tip"
                    >
                      <BetterIcon name="info" className="h-3.5 w-3.5" aria-hidden />
                    </button>
                    <span
                      id="place-info-tip"
                      role="tooltip"
                      className="pointer-events-none absolute left-0 top-full z-20 mt-1.5 w-56 rounded-md border border-border bg-card px-2.5 py-2 text-xs font-normal leading-snug text-muted-foreground opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      ZIP & YouTube push only — live preview stays where you drag.
                    </span>
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PLACE_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={chipOn(placeMode === m.id)}
                      onClick={() => setPlaceMode(m.id)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {PLACE_MODES.find((m) => m.id === placeMode)?.hint}
                </p>
              </div>
            </div>

            <div className={`${panelClass} space-y-3`}>
              <h3 className="font-semibold">Preview</h3>
              {previewVideo && previewParts ? (
                <BadgeStage
                  className="rounded-md"
                  thumbnail={previewVideo.thumbnail}
                  badgeSrc={badgeSrcFor(previewParts)}
                  offset={offset}
                  badgeId={badgeId}
                  scale={scale}
                  rotate={rotate}
                  onOffset={applyOffset}
                  zones={showSafe ? YT_UI_ZONES : null}
                />
              ) : (
                <p className="text-sm text-muted-foreground">Select a video to preview.</p>
              )}
              <p className="text-xs text-muted-foreground">
                Drag the badge to place it. Corner buttons snap quickly.
              </p>
            </div>
          </div>

          <div className={`${panelClass} space-y-3`}>
            <p className="text-xs text-muted-foreground">
              Drag the badge in preview, or snap to a corner.
            </p>
            <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
              <div>
                <label className="text-sm">Position</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {POSITIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`${chipOn(isOffsetPreset(offset, p, badgeId, scale))} uppercase`}
                      onClick={() => applyOffset(positionPreset(p, badgeId, scale))}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-3 -mt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    className="accent-primary h-3.5 w-3.5"
                    checked={showSafe}
                    onChange={(e) => setShowSafe(e.target.checked)}
                  />
                  Show YouTube duration-stamp zone in preview
                </label>
              </div>
              <div>
                <label className="text-sm">Scale ({scale.toFixed(1)})</label>
                <input
                  type="range"
                  min={0.4}
                  max={1.6}
                  step={0.1}
                  value={scale}
                  onChange={(e) => {
                    const s = Number(e.target.value)
                    setScale(s)
                    applyOffset(offset, badgeId, s)
                  }}
                  className="input-range mt-2"
                />
              </div>
              <div>
                <label className="text-sm">Rotate ({rotate}°)</label>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  step={1}
                  value={rotate}
                  onChange={(e) => setRotate(Number(e.target.value))}
                  className="input-range mt-2"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={outlineClass} onClick={() => setStep(1)}>
              Back
            </button>
            <button
              type="button"
              className={isPro ? btnClass : outlineClass}
              disabled={busy || Boolean(batchPreview) || !selectedList.length || zipOverLimit || !isPro}
              title={
                !isPro
                  ? 'ZIP is a Pro feature'
                  : zipOverLimit
                  ? `Select at most ${EXPORT_ZIP_MAX} videos`
                  : !selectedList.length
                    ? 'Select at least one video'
                    : undefined
              }
              onClick={() => openBatchPreview('zip')}
            >
              {busy ? 'Working…' : isPro ? `Download ZIP (${selectedList.length})` : 'ZIP (Pro)'}
            </button>
            {previewVideo && selected.has(previewVideo.id) && (
              <button
                type="button"
                className={outlineClass}
                disabled={busy || (!isPro && pngRemaining === 0)}
                onClick={() => downloadOne(previewVideo)}
              >
                Download preview PNG
                {!isPro && pngRemaining != null ? ` (${pngRemaining} left)` : ''}
              </button>
            )}
            {authStatus !== 'loading' &&
              (ytConnected ? (
                <button
                  type="button"
                  className={outlineClass}
                  disabled={busy || Boolean(batchPreview) || !pushList.length || !isPro}
                  title={
                    !isPro
                      ? 'YouTube push is a Pro feature'
                      : selectedList.length > YOUTUBE_PUSH_MAX
                      ? `Pushes first ${YOUTUBE_PUSH_MAX} selected (API quota)`
                      : session?.user?.youtubeChannelTitle
                        ? `Push to ${session.user.youtubeChannelTitle}`
                        : 'Push to your YouTube channel'
                  }
                  onClick={() => openBatchPreview('push')}
                >
                  {busy
                    ? 'Pushing…'
                    : isPro
                      ? `Push to YouTube (${pushList.length})`
                      : 'Push (Pro)'}
                </button>
              ) : (
                <button type="button" className={outlineClass} disabled={busy} onClick={connectYouTube}>
                  {authStatus === 'authenticated'
                    ? 'Reconnect YouTube (channel access)'
                    : 'Connect YouTube to push'}
                </button>
              ))}
            {!isPro && (
              <Link
                href="/#pricing"
                className={pngRemaining === 0 ? btnClass : outlineClass}
              >
                Upgrade to Pro
              </Link>
            )}
          </div>
          {ytConnected && session?.user?.youtubeChannelTitle && (
            <p className="text-xs text-muted-foreground">
              Connected as {session.user.youtubeChannelTitle}. Push only updates videos you own
              {selectedList.length > YOUTUBE_PUSH_MAX ? ` (max ${YOUTUBE_PUSH_MAX} per run)` : ''}.
            </p>
          )}
        </section>
      )}

      {step === 3 && (
        <section className={`${panelClass} space-y-4`}>
          <h2 className="text-lg font-semibold">Export ready</h2>
          <p className="text-sm text-muted-foreground">
            Download PNGs / ZIP for YouTube Studio, or push live if your channel is connected.
          </p>
          <div className="flex gap-2">
            <button type="button" className={outlineClass} onClick={() => setStep(2)}>
              Back to badges
            </button>
            <button
              type="button"
              className={btnClass}
              onClick={() => {
                setStep(0)
                setChannel(null)
                setVideos([])
                setScanned(0)
                setPageToken(null)
                setSelected(new Set())
                setExportsMap({})
                setError('')
                ownedBootstrapped.current = null
              }}
            >
              New scan
            </button>
          </div>
        </section>
      )}

      <TextFontModal
        open={textFontOpen}
        onClose={() => setTextFontOpen(false)}
        parts={previewParts}
        badgeSrc={previewParts ? badgeSrcFor(previewParts) : ''}
        fontId={fontId}
        fieldFonts={fieldFonts}
        textOverride={textOverride}
        onFontAll={(id) => {
          setFontId(id)
          setFieldFonts({})
        }}
        onPatchText={patchText}
        onFieldFont={(role, id) => setFieldFonts((prev) => ({ ...prev, [role]: id }))}
        onResetText={() => setTextOverride(null)}
      />

      <Modal
        isOpen={Boolean(batchPreview)}
        onClose={() => !busy && setBatchPreview(null)}
        title={
          batchPreview?.mode === 'push' ? 'Preview before push' : 'Preview before ZIP'
        }
        className="max-w-4xl max-h-[90vh]"
      >
        {batchPreview?.loading ? (
          <p className="text-sm text-muted-foreground">Preparing previews…</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-3">
              Drag each badge to fine-tune. Uncheck any to skip.
              {batchPreview?.mode === 'push'
                ? ` Push replaces live thumbnails${
                    session?.user?.youtubeChannelTitle
                      ? ` on ${session.user.youtubeChannelTitle}`
                      : ''
                  }.`
                : ''}
              {batchPreview?.overflow?.length
                ? ` +${batchPreview.overflow.length} more will use Place settings without preview.`
                : ''}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {batchPreview?.previews?.map((p) => {
                const on = batchPreview.approved.has(p.videoId)
                const video = (batchPreview.mode === 'push' ? pushList : selectedList).find(
                  (v) => v.id === p.videoId
                )
                const parts = video ? partsFor(video) : null
                return (
                  <div
                    key={p.videoId}
                    className={`space-y-1.5 ${on ? '' : 'opacity-40'}`}
                  >
                    <div className="relative">
                      {parts && p.thumbnailUrl ? (
                        <BadgeStage
                          className="rounded-md"
                          thumbnail={p.thumbnailUrl}
                          badgeSrc={badgeSrcFor(parts, p.offset)}
                          offset={p.offset}
                          badgeId={badgeId}
                          scale={scale}
                          rotate={rotate}
                          onOffset={(next) => setBatchOffset(p.videoId, next)}
                        />
                      ) : (
                        <div className="aspect-video rounded-md bg-muted" />
                      )}
                      <label className="absolute left-2 top-2 z-10 inline-flex cursor-pointer">
                        <input
                          type="checkbox"
                          className="accent-primary h-4 w-4"
                          checked={on}
                          onChange={() => togglePreviewApproved(p.videoId)}
                        />
                      </label>
                    </div>
                    <p className="line-clamp-2 text-xs text-muted-foreground">{p.title}</p>
                  </div>
                )
              })}
            </div>
            <div className="flex flex-wrap gap-2 justify-end sticky bottom-0 bg-background pt-2">
              <button type="button" className={outlineClass} disabled={busy} onClick={() => setBatchPreview(null)}>
                Cancel
              </button>
              <button
                type="button"
                className={btnClass}
                disabled={
                  busy ||
                  (!batchPreview?.approved?.size && !batchPreview?.overflow?.length)
                }
                onClick={confirmBatchPreview}
              >
                {busy
                  ? 'Working…'
                  : batchPreview?.mode === 'push'
                    ? 'Push approved'
                    : 'Download ZIP'}
              </button>
            </div>
          </>
        )}
      </Modal>

      <Toast
        open={toast.open}
        message={toast.message}
        tone={toast.tone}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      />
    </div>
  )
}

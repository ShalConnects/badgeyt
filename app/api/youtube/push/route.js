import { NextResponse } from 'next/server'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { pushThumbnailsSchema, validateSchema } from '@/libs/validation-schemas'
import { withApiLogging } from '@/libs/api-middleware'
import { requireAuth } from '@/libs/auth-helpers'
import { composeThumbnail } from '@/libs/compose-thumbnail'
import { assertPro } from '@/libs/entitlements'
import {
  filterOwnedVideoIds,
  getValidYouTubeToken,
  setVideoThumbnail,
} from '@/libs/youtube-auth'

async function handlePost(request) {
  try {
    const auth = await requireAuth()
    if (auth instanceof NextResponse) return auth
    await assertPro(auth.session.user.id)

    const limited = await rateLimit(
      request,
      rateLimitPresets.strict.limit,
      rateLimitPresets.strict.windowMs
    )
    if (limited) return limited

    const body = await request.json()
    const validation = validateSchema(pushThumbnailsSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.message, details: validation.error.details },
        { status: 400 }
      )
    }

    const {
      badgeId,
      bottomText,
      position,
      offset,
      scale,
      rotate,
      matchColors,
      theme,
      locale,
      fontId,
      fonts,
      accentId,
      smartPlace,
      smartCorners,
      items,
    } = validation.data
    console.log('[yt-push]', 'start', {
      userId: auth.session.user.id,
      itemCount: items.length,
      badgeId,
    })
    const { accessToken, channelId } = await getValidYouTubeToken(auth.session.user.id)
    console.log('[yt-push]', 'token-ok', { channelId })

    const owned = new Set(
      await filterOwnedVideoIds(
        items.map((i) => i.videoId),
        channelId,
        accessToken
      )
    )
    console.log('[yt-push]', 'ownership', { owned: owned.size })

    const results = []
    for (const item of items) {
      if (!owned.has(item.videoId)) {
        console.log('[yt-push]', 'skip-not-owned', item.videoId)
        results.push({ videoId: item.videoId, ok: false, error: 'Not owned by your channel' })
        continue
      }
      try {
        const png = await composeThumbnail({
          videoId: item.videoId,
          thumbnailUrl: item.thumbnailUrl,
          badgeId,
          topText: item.topText,
          bottomText,
          number: item.number,
          unit: item.unit,
          position,
          offset: item.offset ?? offset,
          scale,
          rotate,
          matchColors,
          theme,
          locale,
          fontId,
          fonts,
          accentId,
          smartPlace: item.offset ? false : smartPlace,
          smartCorners,
        })
        await setVideoThumbnail(item.videoId, png, accessToken)
        console.log('[yt-push]', 'ok', item.videoId)
        results.push({ videoId: item.videoId, ok: true })
      } catch (e) {
        console.log('[yt-push]', 'fail', item.videoId, e.message)
        results.push({ videoId: item.videoId, ok: false, error: e.message || 'Push failed' })
      }
    }

    console.log('[yt-push]', 'done', {
      pushed: results.filter((r) => r.ok).length,
      failed: results.filter((r) => !r.ok).length,
    })

    return NextResponse.json({
      channelId,
      pushed: results.filter((r) => r.ok).length,
      failed: results.filter((r) => !r.ok).length,
      results,
    })
  } catch (error) {
    const handled = handleApiError(error)
    if (handled) return handled
    return NextResponse.json({ error: error.message || 'Push failed' }, { status: 500 })
  }
}

export const POST = withApiLogging(handlePost, { logRequestBody: false })

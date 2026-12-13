import { NextResponse } from 'next/server'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { pushThumbnailsSchema, validateSchema } from '@/libs/validation-schemas'
import { withApiLogging } from '@/libs/api-middleware'
import { requireAuth } from '@/libs/auth-helpers'
import { composeBatchItem, mapPool } from '@/libs/compose-batch'
import { assertPro } from '@/libs/entitlements'
import {
  filterOwnedVideoIds,
  getValidYouTubeToken,
  setVideoThumbnail,
} from '@/libs/youtube-auth'

export const maxDuration = 60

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

    const { items, ...opts } = validation.data
    const userId = auth.session.user.id
    const { accessToken, channelId } = await getValidYouTubeToken(userId)

    const owned = new Set(
      await filterOwnedVideoIds(
        items.map((i) => i.videoId),
        channelId,
        accessToken
      )
    )

    const results = await mapPool(items, 2, async ({ videoId, ...item }) => {
      if (!owned.has(videoId)) return { videoId, ok: false, error: 'Not owned by your channel' }
      try {
        const png = await composeBatchItem(userId, { videoId, ...item }, opts)
        await setVideoThumbnail(videoId, png, accessToken)
        return { videoId, ok: true }
      } catch (e) {
        return { videoId, ok: false, error: e.message || 'Push failed' }
      }
    })
    const pushed = results.filter((r) => r.ok).length

    return NextResponse.json({
      channelId,
      pushed,
      failed: results.length - pushed,
      results,
    })
  } catch (error) {
    const handled = handleApiError(error)
    if (handled) return handled
    return NextResponse.json({ error: error.message || 'Push failed' }, { status: 500 })
  }
}

export const POST = withApiLogging(handlePost, { logRequestBody: false })

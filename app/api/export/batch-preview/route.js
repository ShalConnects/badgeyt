import { NextResponse } from 'next/server'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { batchPreviewSchema, validateSchema } from '@/libs/validation-schemas'
import { withApiLogging } from '@/libs/api-middleware'
import { pickSmartOffset } from '@/libs/smart-place'
import { resolveOffset } from '@/libs/badges'
import { requireAuth } from '@/libs/auth-helpers'
import { fetchThumbnailBuffer } from '@/libs/safe-image'

async function handlePost(request) {
  try {
    const auth = await requireAuth()
    if (auth instanceof NextResponse) return auth

    const limited = await rateLimit(
      request,
      rateLimitPresets.strict.limit,
      rateLimitPresets.strict.windowMs
    )
    if (limited) return limited

    const body = await request.json()
    const validation = validateSchema(batchPreviewSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.message, details: validation.error.details },
        { status: 400 }
      )
    }

    const { badgeId, position, offset, scale, smartPlace, smartCorners, items } =
      validation.data

    const previews = []
    for (const item of items) {
      let place = item.offset ? resolveOffset(item.offset, badgeId, scale) : null
      if (!place && smartPlace !== false) {
        const buf = await fetchThumbnailBuffer(item.thumbnailUrl)
        place = await pickSmartOffset(buf, badgeId, scale, smartCorners)
      }
      if (!place) place = resolveOffset(offset ?? position, badgeId, scale)

      previews.push({
        videoId: item.videoId,
        title: item.title || item.videoId,
        thumbnailUrl: item.thumbnailUrl,
        offset: place,
      })
    }

    return NextResponse.json({ previews })
  } catch (error) {
    const handled = handleApiError(error)
    if (handled) return handled
    return NextResponse.json({ error: error.message || 'Preview failed' }, { status: 500 })
  }
}

export const POST = withApiLogging(handlePost, { logRequestBody: false })

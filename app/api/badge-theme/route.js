import { NextResponse } from 'next/server'
import { z } from 'zod'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { validateSchema } from '@/libs/validation-schemas'
import { withApiLogging } from '@/libs/api-middleware'
import { themeFromImageBuffer } from '@/libs/badge-theme-server'
import { DEFAULT_THEME } from '@/libs/badge-theme'
import { fetchThumbnailBuffer } from '@/libs/safe-image'

const schema = z.object({
  thumbnailUrl: z.string().url(),
})

async function handlePost(request) {
  try {
    const limited = await rateLimit(
      request,
      rateLimitPresets.moderate.limit,
      rateLimitPresets.moderate.windowMs
    )
    if (limited) return limited

    const body = await request.json()
    const validation = validateSchema(schema, body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.message, details: validation.error.details },
        { status: 400 }
      )
    }

    const buf = await fetchThumbnailBuffer(validation.data.thumbnailUrl, {
      cache: 'force-cache',
    })
    const theme = await themeFromImageBuffer(buf)
    return NextResponse.json({ theme })
  } catch (error) {
    if (error?.name === 'ValidationError') {
      const handled = handleApiError(error)
      if (handled) return handled
    }
    return NextResponse.json({ theme: DEFAULT_THEME })
  }
}

export const POST = withApiLogging(handlePost, { logRequestBody: false })

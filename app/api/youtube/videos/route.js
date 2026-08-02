import { NextResponse } from 'next/server'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { youtubeVideosSchema, validateSchema } from '@/libs/validation-schemas'
import { withApiLogging } from '@/libs/api-middleware'
import { listVideosOverThreshold } from '@/libs/youtube'

async function handlePost(request) {
  try {
    const limited = await rateLimit(
      request,
      rateLimitPresets.strict.limit,
      rateLimitPresets.strict.windowMs
    )
    if (limited) return limited

    const body = await request.json()
    const validation = validateSchema(youtubeVideosSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.message, details: validation.error.details },
        { status: 400 }
      )
    }

    const result = await listVideosOverThreshold(validation.data)
    return NextResponse.json(result)
  } catch (error) {
    const handled = handleApiError(error)
    if (handled) return handled
    return NextResponse.json({ error: error.message || 'Failed to scan videos' }, { status: 500 })
  }
}

export const POST = withApiLogging(handlePost, { logRequestBody: true })

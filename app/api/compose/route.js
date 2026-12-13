import { NextResponse } from 'next/server'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { composeSchema, validateSchema } from '@/libs/validation-schemas'
import { withApiLogging } from '@/libs/api-middleware'
import { composeThumbnail } from '@/libs/compose-thumbnail'
import { requireAuth } from '@/libs/auth-helpers'
import { consumeFreePngs, refundFreePngs } from '@/libs/entitlements'

async function handlePost(request) {
  let reserved = false
  let userId = null
  try {
    const auth = await requireAuth()
    if (auth instanceof NextResponse) return auth
    userId = auth.session.user.id

    const limited = await rateLimit(
      request,
      rateLimitPresets.moderate.limit,
      rateLimitPresets.moderate.windowMs
    )
    if (limited) return limited

    const body = await request.json()
    const validation = validateSchema(composeSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.message, details: validation.error.details },
        { status: 400 }
      )
    }

    const { remaining } = await consumeFreePngs(userId, 1)
    reserved = remaining != null
    const png = await composeThumbnail({ ...validation.data, userId })
    const name = (validation.data.fileName || 'thumbnail').replace(/[^\w.-]+/g, '_')
    const headers = {
      'Content-Type': 'image/png',
      'Content-Disposition': `attachment; filename="${name}.png"`,
    }
    if (remaining != null) headers['X-Png-Remaining'] = String(remaining)

    return new NextResponse(new Uint8Array(png), { headers })
  } catch (error) {
    if (reserved && userId) await refundFreePngs(userId, 1).catch(() => {})
    const handled = handleApiError(error)
    if (handled) return handled
    return NextResponse.json({ error: error.message || 'Compose failed' }, { status: 500 })
  }
}

export const POST = withApiLogging(handlePost, { logRequestBody: false })

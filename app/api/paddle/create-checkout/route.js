import { NextResponse } from 'next/server'
import { requireAuth } from '@/libs/auth-helpers'
import { handleApiError } from '@/libs/api'
import { withApiLogging } from '@/libs/api-middleware'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { assertAllowedPriceId, createCheckoutTransaction } from '@/libs/paddle'
import { getUrl, appConfig } from '@/config/app'
import { z } from 'zod'
import { validateSchema } from '@/libs/validation-schemas'

const schema = z.object({
  priceId: z.string().regex(/^pri_[a-z\d]+$/, 'Invalid Paddle price ID'),
})

async function handlePost(request) {
  try {
    const authResult = await requireAuth()
    if (authResult instanceof NextResponse) return authResult

    const limited = await rateLimit(
      request,
      rateLimitPresets.strict.limit,
      rateLimitPresets.strict.windowMs
    )
    if (limited) return limited

    const { session } = authResult
    const userId = session.user?.id
    if (!userId) {
      return NextResponse.json({ error: 'User ID not found in session' }, { status: 400 })
    }

    const body = await request.json()
    const validation = validateSchema(schema, body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.message, details: validation.error.details },
        { status: 400 }
      )
    }

    const priceId = assertAllowedPriceId(validation.data.priceId)
    const { url } = await createCheckoutTransaction({
      userId,
      email: session.user?.email,
      priceId,
      successUrl: `${getUrl(appConfig.dashboardUrl)}?success=true`,
    })

    return NextResponse.json({ url })
  } catch (error) {
    const errorResponse = handleApiError(error)
    if (errorResponse) return errorResponse
    return NextResponse.json({ error: 'Failed to create checkout' }, { status: 500 })
  }
}

export const POST = withApiLogging(handlePost, { logRequestBody: false, logResponseBody: false })

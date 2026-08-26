import { NextResponse } from 'next/server'
import { requireAuth } from '@/libs/auth-helpers'
import { handleApiError } from '@/libs/api'
import { withApiLogging } from '@/libs/api-middleware'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { findUserById } from '@/libs/db/users'
import { createBillingPortalUrl } from '@/libs/billing-portal'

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

    const userId = authResult.session.user?.id
    if (!userId) {
      return NextResponse.json({ error: 'User ID not found in session' }, { status: 400 })
    }

    const user = await findUserById(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const url = await createBillingPortalUrl(user)
    return NextResponse.json({ url })
  } catch (error) {
    const errorResponse = handleApiError(error)
    if (errorResponse) return errorResponse
    return NextResponse.json({ error: 'Failed to open billing portal' }, { status: 500 })
  }
}

export const POST = withApiLogging(handlePost, { logRequestBody: false, logResponseBody: false })

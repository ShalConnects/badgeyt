import { NextResponse } from 'next/server'
import { requireAuth } from '@/libs/auth-helpers'
import { getEntitlement } from '@/libs/entitlements'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'

export async function GET(request) {
  try {
    const limited = await rateLimit(
      request,
      rateLimitPresets.moderate.limit,
      rateLimitPresets.moderate.windowMs
    )
    if (limited) return limited

    const auth = await requireAuth()
    if (auth instanceof NextResponse) return auth
    const data = await getEntitlement(auth.session.user.id)
    return NextResponse.json(data)
  } catch (error) {
    const handled = handleApiError(error)
    if (handled) return handled
    return NextResponse.json({ error: 'Failed to load entitlement' }, { status: 500 })
  }
}

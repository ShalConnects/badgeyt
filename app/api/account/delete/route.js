import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/libs/next-auth'
import { requestAccountDeletion } from '@/libs/account-delete'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'

export async function POST(request) {
  try {
    const limited = await rateLimit(
      request,
      rateLimitPresets.strict.limit,
      rateLimitPresets.strict.windowMs
    )
    if (limited) return limited

    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const result = await requestAccountDeletion(session.user.id, body?.confirmation)

    return NextResponse.json(result)
  } catch (error) {
    const handled = handleApiError(error)
    if (handled) return handled
    return NextResponse.json({ error: error.message || 'Delete failed' }, { status: 400 })
  }
}

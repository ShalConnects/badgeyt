import NextAuth from 'next-auth'
import { authOptions } from '@/libs/next-auth'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'

const handler = NextAuth(authOptions)

// Brute-force guard for the endpoints that verify a password or send a magic link
const THROTTLED = /\/(callback\/credentials|signin\/email)$/

async function POST(request, ctx) {
  if (THROTTLED.test(new URL(request.url).pathname)) {
    const { limit, windowMs } = rateLimitPresets.strict
    const limited = await rateLimit(request, limit, windowMs)
    if (limited) return limited
  }
  return handler(request, ctx)
}

export { handler as GET, POST }

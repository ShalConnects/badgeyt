import { NextResponse } from 'next/server'
import { pingDb } from '@/libs/supabase'
import { isRedisReady } from '@/libs/redis'

export const dynamic = 'force-dynamic'

export async function GET() {
  const checks = {
    supabase: false,
    redis: isRedisReady(),
    google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  }
  try {
    await pingDb()
    checks.supabase = true
  } catch {
    /* reported below */
  }
  const ok = checks.supabase
  return NextResponse.json(
    { status: ok ? 'ok' : 'degraded', ...checks },
    { status: ok ? 200 : 503 }
  )
}

import { NextResponse } from 'next/server'
import { connectDB } from '@/libs/mongo'
import { isRedisReady } from '@/libs/redis'

export const dynamic = 'force-dynamic'

export async function GET() {
  const checks = { mongo: false, redis: isRedisReady() }
  try {
    await connectDB()
    checks.mongo = true
  } catch {
    /* reported below */
  }
  const ok = checks.mongo
  return NextResponse.json(
    { status: ok ? 'ok' : 'degraded', ...checks },
    { status: ok ? 200 : 503 }
  )
}

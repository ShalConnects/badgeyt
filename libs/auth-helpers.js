import { getServerSession } from 'next-auth'
import { authOptions } from './next-auth'
import { NextResponse } from 'next/server'
import { logError } from './logger'

/**
 * Middleware helper to check if user is authenticated
 * Returns session if authenticated, or null if not
 */

export async function getAuthSession() {
  try {
    const session = await getServerSession(authOptions)
    return session
  } catch (error) {
    logError('Auth session error', error)
    return null
  }
}

/**
 * Check if user is authenticated, return 401 if not
 */
export async function requireAuth() {
  const session = await getAuthSession()
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Authentication required' },
      { status: 401 }
    )
  }
  return { session }
}

/** Admin = session email matches ADMIN_EMAIL (comma-separated allowlist). */
export async function requireAdmin() {
  const auth = await requireAuth()
  if (auth instanceof NextResponse) return auth
  const email = auth.session.user?.email?.toLowerCase()
  const allow = (process.env.ADMIN_EMAIL || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  if (!email || !allow.includes(email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  return auth
}


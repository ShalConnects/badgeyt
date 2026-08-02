import { NextResponse } from 'next/server'
import { requireAuth } from '@/libs/auth-helpers'
import { assertPro } from '@/libs/entitlements'
import { handleApiError } from '@/libs/api'
import { createYtProjectSchema, validateSchema } from '@/libs/validation-schemas'
import { withApiLogging } from '@/libs/api-middleware'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { listProjectsForUser, createProject } from '@/libs/db/projects'

async function requireProAuth(request) {
  const auth = await requireAuth()
  if (auth instanceof NextResponse) return auth
  const limited = await rateLimit(
    request,
    rateLimitPresets.moderate.limit,
    rateLimitPresets.moderate.windowMs
  )
  if (limited) return limited
  await assertPro(auth.session.user.id)
  return auth
}

async function handleGet(request) {
  try {
    const auth = await requireProAuth(request)
    if (auth instanceof NextResponse) return auth
    const projects = await listProjectsForUser(auth.session.user.id)
    return NextResponse.json({ projects })
  } catch (error) {
    const handled = handleApiError(error)
    if (handled) return handled
    return NextResponse.json({ error: 'Failed to load projects' }, { status: 500 })
  }
}

async function handlePost(request) {
  try {
    const auth = await requireProAuth(request)
    if (auth instanceof NextResponse) return auth

    const body = await request.json()
    const validation = validateSchema(createYtProjectSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.message, details: validation.error.details },
        { status: 400 }
      )
    }

    const project = await createProject({
      ...validation.data,
      userId: auth.session.user.id,
    })
    return NextResponse.json({ project })
  } catch (error) {
    const handled = handleApiError(error)
    if (handled) return handled
    return NextResponse.json({ error: 'Failed to save project' }, { status: 500 })
  }
}

export const GET = withApiLogging(handleGet)
export const POST = withApiLogging(handlePost, { logRequestBody: true })

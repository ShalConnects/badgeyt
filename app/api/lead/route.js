import { NextResponse } from 'next/server'
import { requireAdmin } from '@/libs/auth-helpers'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { createLeadSchema, validateSchema } from '@/libs/validation-schemas'
import { withApiLogging } from '@/libs/api-middleware'
import { createLead, listLeads } from '@/libs/db/leads'

async function handlePost(request) {
  try {
    const rateLimitResult = await rateLimit(
      request,
      rateLimitPresets.moderate.limit,
      rateLimitPresets.moderate.windowMs
    )
    if (rateLimitResult) return rateLimitResult

    const body = await request.json()
    const validation = validateSchema(createLeadSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.message, details: validation.error.details },
        { status: 400 }
      )
    }

    const { name, email, message } = validation.data
    await createLead({ name, email, message })
    return NextResponse.json({ success: true })
  } catch (error) {
    const errorResponse = handleApiError(error)
    if (errorResponse) return errorResponse
    return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 })
  }
}

export const POST = withApiLogging(handlePost, { logRequestBody: false, logResponseBody: false })

async function handleGet() {
  try {
    const authResult = await requireAdmin()
    if (authResult instanceof NextResponse) return authResult
    const leads = await listLeads()
    return NextResponse.json({ leads })
  } catch (error) {
    const errorResponse = handleApiError(error)
    if (errorResponse) return errorResponse
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 })
  }
}

export const GET = withApiLogging(handleGet)

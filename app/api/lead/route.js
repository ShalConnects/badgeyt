import { NextResponse } from 'next/server'
import { connectDB } from '@/libs/mongo'
import Lead from '@/models/Lead'
import { requireAdmin } from '@/libs/auth-helpers'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { createLeadSchema, validateSchema } from '@/libs/validation-schemas'
import { withApiLogging } from '@/libs/api-middleware'

/**
 * @swagger
 * /api/lead:
 *   post:
 *     summary: Create a new lead
 *     tags: [Leads]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - message
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               message:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 5000
 *                 example: I'm interested in your product
 *     responses:
 *       200:
 *         description: Lead created successfully
 *       400:
 *         description: Validation error
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Server error
 *   get:
 *     summary: Get all leads (requires authentication)
 *     tags: [Leads]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of leads
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
async function handlePost(request) {
  try {
    // Apply rate limiting to public endpoint
    const rateLimitResult = await rateLimit(request, rateLimitPresets.moderate.limit, rateLimitPresets.moderate.windowMs)
    if (rateLimitResult) {
      return rateLimitResult
    }
    
    await connectDB()
    
    const body = await request.json()
    
    // Validate request body with Zod schema
    const validation = validateSchema(createLeadSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        {
          error: validation.error.message,
          details: validation.error.details
        },
        { status: 400 }
      )
    }
    
    // Use validated and sanitized data from schema
    const { name, email, message } = validation.data
    
    const lead = new Lead({
      name,
      email,
      message,
      createdAt: new Date()
    })
    
    await lead.save()
    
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
    if (authResult instanceof NextResponse) {
      return authResult
    }
    
    await connectDB()
    const leads = await Lead.find().sort({ createdAt: -1 })
    return NextResponse.json({ leads })
  } catch (error) {
    const errorResponse = handleApiError(error)
    if (errorResponse) return errorResponse
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 })
  }
}

export const GET = withApiLogging(handleGet)

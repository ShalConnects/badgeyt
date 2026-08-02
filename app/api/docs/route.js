import { swaggerSpec } from '@/libs/swagger'
import { NextResponse } from 'next/server'
import { appConfig } from '@/config/app'

/**
 * @swagger
 * /api/docs:
 *   get:
 *     summary: Get API documentation (Swagger/OpenAPI spec)
 *     tags: [Documentation]
 *     responses:
 *       200:
 *         description: OpenAPI specification
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 */
export async function GET() {
  const enabled =
    process.env.NODE_ENV === 'production'
      ? process.env.ENABLE_API_DOCS === 'true'
      : appConfig.features.enableApiDocs
  if (!enabled) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(swaggerSpec)
}


import { NextResponse } from 'next/server'
import JSZip from 'jszip'
import { handleApiError } from '@/libs/api'
import { rateLimit, rateLimitPresets } from '@/libs/rate-limit'
import { exportZipSchema, validateSchema } from '@/libs/validation-schemas'
import { withApiLogging } from '@/libs/api-middleware'
import { composeBatchItem, mapPool } from '@/libs/compose-batch'
import { requireAuth } from '@/libs/auth-helpers'
import { assertPro } from '@/libs/entitlements'
import { appConfig } from '@/config/app'

export const maxDuration = 60

async function handlePost(request) {
  try {
    const auth = await requireAuth()
    if (auth instanceof NextResponse) return auth
    await assertPro(auth.session.user.id)

    const limited = await rateLimit(
      request,
      rateLimitPresets.strict.limit,
      rateLimitPresets.strict.windowMs
    )
    if (limited) return limited

    const body = await request.json()
    const validation = validateSchema(exportZipSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.message, details: validation.error.details },
        { status: 400 }
      )
    }

    const { items, ...opts } = validation.data
    const userId = auth.session.user.id
    const zip = new JSZip()

    const pngs = await mapPool(items, 3, (item) => composeBatchItem(userId, item, opts))
    items.forEach((item, i) => {
      const safe = (item.title || item.videoId).slice(0, 60).replace(/[^\w.-]+/g, '_')
      zip.file(`${safe}-${item.videoId}.png`, pngs[i])
    })

    const buf = await zip.generateAsync({ type: 'nodebuffer' })
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${appConfig.exportZipName}"`,
      },
    })
  } catch (error) {
    const handled = handleApiError(error)
    if (handled) return handled
    return NextResponse.json({ error: error.message || 'Export failed' }, { status: 500 })
  }
}

export const POST = withApiLogging(handlePost, { logRequestBody: false })

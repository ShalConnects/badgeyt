import { NextResponse } from 'next/server'
import { verifyPaddleWebhook, paddleSubscriptionActive } from '@/libs/paddle'
import { setUserAccess } from '@/libs/user-helpers'
import { hardDeleteIfPending } from '@/libs/account-delete'
import { logError, logInfo } from '@/libs/logger'

function userFilter(data) {
  const userId = data?.custom_data?.userId
  if (userId) return { id: userId }
  const customerId = data?.customer_id
  if (customerId) return { paddleCustomerId: customerId }
  return null
}

function accessPatch(data, active) {
  return {
    hasAccess: active,
    paddleCustomerId: data?.customer_id || undefined,
    subscriptionId: data?.id || undefined,
    subscriptionStatus: data?.status || (active ? 'active' : 'canceled'),
  }
}

export async function POST(request) {
  const rawBody = await request.text()
  const signature = request.headers.get('paddle-signature') || ''

  if (!verifyPaddleWebhook(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  let event
  try {
    event = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const type = event?.event_type
  const data = event?.data
  const filter = userFilter(data)

  try {
    switch (type) {
      case 'subscription.activated':
      case 'subscription.created':
      case 'subscription.updated':
      case 'subscription.resumed': {
        if (!filter || !paddleSubscriptionActive(data?.status)) break
        const updated = await setUserAccess(filter, accessPatch(data, true))
        if (!updated) return NextResponse.json({ error: 'Update failed' }, { status: 500 })
        break
      }
      case 'subscription.canceled':
      case 'subscription.past_due':
      case 'subscription.paused': {
        if (!filter) break
        const wiped = await hardDeleteIfPending(filter)
        if (!wiped) {
          const updated = await setUserAccess(filter, accessPatch(data, false))
          if (!updated) return NextResponse.json({ error: 'Update failed' }, { status: 500 })
        }
        break
      }
      case 'transaction.completed': {
        const subId = data?.subscription_id
        if (!filter || !subId) break
        const updated = await setUserAccess(filter, {
          hasAccess: true,
          paddleCustomerId: data?.customer_id || undefined,
          subscriptionId: subId,
          subscriptionStatus: 'active',
        })
        if (!updated) return NextResponse.json({ error: 'Update failed' }, { status: 500 })
        break
      }
      default:
        logInfo(`Unhandled Paddle event: ${type}`, { eventType: type })
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    logError('Paddle webhook failed', error, { eventType: type })
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}

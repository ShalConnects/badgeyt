import crypto from 'crypto'
import { appConfig } from '@/config/app'
import { logError } from './logger'

const API = {
  sandbox: 'https://sandbox-api.paddle.com',
  live: 'https://api.paddle.com',
}

function apiBase() {
  return API[appConfig.paddleEnv] || API.sandbox
}

function apiKey() {
  const key = process.env.PADDLE_API_KEY
  if (!key) throw new Error('PADDLE_API_KEY is not configured')
  return key
}

/** Server-side allowlist of checkout price IDs from app config / env. */
export function assertAllowedPriceId(priceId) {
  const allowed = new Set(Object.values(appConfig.paddlePrices).filter(Boolean))
  if (!allowed.size) {
    throw new Error('No Paddle price IDs configured')
  }
  if (!priceId || !allowed.has(priceId)) {
    const err = new Error('Invalid or disallowed Paddle price ID')
    err.name = 'ValidationError'
    throw err
  }
  return priceId
}

export async function paddleFetch(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${apiBase()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      'Content-Type': 'application/json',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const detail = data?.error?.detail || data?.error?.message || res.statusText
    logError('Paddle API error', new Error(detail), { path, status: res.status })
    throw new Error(detail || 'Paddle API request failed')
  }
  return data
}

/** Create a transaction; open it with Paddle.js (transactionId), not checkout.url. */
export async function createCheckoutTransaction({ userId, email, priceId }) {
  const payload = {
    items: [{ price_id: priceId, quantity: 1 }],
    custom_data: { userId: String(userId) },
  }
  if (email) payload.customer = { email: email.toLowerCase() }

  const { data } = await paddleFetch('/transactions', { method: 'POST', body: payload })
  if (!data?.id) throw new Error('Paddle transaction id missing')
  return { transactionId: data.id }
}

export function verifyPaddleWebhook(rawBody, signatureHeader) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET
  if (!secret || !signatureHeader) return false

  const parts = Object.fromEntries(
    signatureHeader.split(';').map((part) => {
      const i = part.indexOf('=')
      return i === -1 ? [part, ''] : [part.slice(0, i), part.slice(i + 1)]
    })
  )
  const ts = parts.ts
  const h1 = parts.h1
  if (!ts || !h1) return false
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false // replay window

  const expected = crypto.createHmac('sha256', secret).update(`${ts}:${rawBody}`).digest('hex')
  try {
    return crypto.timingSafeEqual(Buffer.from(h1), Buffer.from(expected))
  } catch {
    return false
  }
}

/** Cancel at period end; returns scheduled end date when available. */
export async function cancelPaddleSubscription(subscriptionId) {
  if (!subscriptionId) return null
  const { data } = await paddleFetch(`/subscriptions/${subscriptionId}/cancel`, {
    method: 'POST',
    body: { effective_from: 'next_billing_period' },
  })
  const at = data?.scheduled_change?.effective_at || data?.current_billing_period?.ends_at
  return at ? new Date(at) : new Date()
}

export function paddleSubscriptionActive(status) {
  return status === 'active' || status === 'trialing'
}

/** Authenticated customer portal URL (invoices, payment method, cancel). */
export async function createCustomerPortalSession(customerId, subscriptionId) {
  const { data } = await paddleFetch(`/customers/${customerId}/portal-sessions`, {
    method: 'POST',
    ...(subscriptionId ? { body: { subscription_ids: [subscriptionId] } } : {}),
  })
  const url = data?.urls?.general?.overview
  if (!url) throw new Error('Paddle portal URL missing')
  return url
}

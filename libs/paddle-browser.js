'use client'

import { appConfig } from '@/config/app'

const SCRIPT = 'https://cdn.paddle.com/paddle/v2/paddle.js'

function loadScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'))
  if (window.Paddle) return Promise.resolve(window.Paddle)
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SCRIPT}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Paddle))
      existing.addEventListener('error', () => reject(new Error('Paddle.js failed to load')))
      return
    }
    const s = document.createElement('script')
    s.src = SCRIPT
    s.async = true
    s.onload = () => resolve(window.Paddle)
    s.onerror = () => reject(new Error('Paddle.js failed to load'))
    document.body.appendChild(s)
  })
}

let ready
async function getPaddle() {
  if (ready) return ready
  ready = (async () => {
    const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN
    if (!token) throw new Error('NEXT_PUBLIC_PADDLE_CLIENT_TOKEN is not configured')
    const Paddle = await loadScript()
    if (appConfig.paddleEnv === 'sandbox') Paddle.Environment.set('sandbox')
    Paddle.Initialize({ token })
    return Paddle
  })()
  return ready
}

/** Open Paddle overlay checkout for an existing transaction. */
export async function openPaddleCheckout(transactionId, { successUrl } = {}) {
  if (!transactionId) throw new Error('Missing Paddle transaction id')
  const Paddle = await getPaddle()
  Paddle.Checkout.open({
    transactionId,
    ...(successUrl ? { settings: { successUrl } } : {}),
  })
}

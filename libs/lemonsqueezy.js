/**
 * Lemon Squeezy — webhook HMAC verification + subscription cancel (server-only)
 */

export async function verifyLemonSqueezyWebhook(rawBody, signature) {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET
  if (!secret || !signature) return false

  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  )

  return crypto.subtle.verify(
    'HMAC',
    key,
    Buffer.from(signature, 'hex'),
    encoder.encode(rawBody)
  )
}

/** Cancel sub; returns access end date when API provides it */
export async function cancelLemonSubscription(subscriptionId) {
  const key = process.env.LEMONSQUEEZY_API_KEY
  if (!key || !subscriptionId) return null

  const res = await fetch(
    `https://api.lemonsqueezy.com/v1/subscriptions/${subscriptionId}`,
    {
      method: 'DELETE',
      headers: {
        Accept: 'application/vnd.api+json',
        'Content-Type': 'application/vnd.api+json',
        Authorization: `Bearer ${key}`,
      },
    }
  )
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Lemon cancel failed: ${res.status} ${text}`)
  }
  const json = await res.json()
  const ends = json?.data?.attributes?.ends_at || json?.data?.attributes?.renews_at
  return ends ? new Date(ends) : new Date()
}

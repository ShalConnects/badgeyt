import crypto from 'crypto'
import { verifyPaddleWebhook } from '@/libs/paddle'

const sign = (body, ts) =>
  `ts=${ts};h1=${crypto.createHmac('sha256', 'sek').update(`${ts}:${body}`).digest('hex')}`

describe('verifyPaddleWebhook', () => {
  beforeAll(() => {
    process.env.PADDLE_WEBHOOK_SECRET = 'sek'
  })
  const now = () => Math.floor(Date.now() / 1000)

  it('accepts a fresh, correctly signed body', () => {
    expect(verifyPaddleWebhook('{}', sign('{}', now()))).toBe(true)
  })
  it('rejects tampered bodies', () => {
    expect(verifyPaddleWebhook('{"x":1}', sign('{}', now()))).toBe(false)
  })
  it('rejects replays outside the 5 minute window', () => {
    expect(verifyPaddleWebhook('{}', sign('{}', now() - 3600))).toBe(false)
  })
})

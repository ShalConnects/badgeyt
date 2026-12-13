/**
 * @jest-environment node
 */
import { handleApiError } from '@/libs/api'

describe('handleApiError', () => {
  it('maps ValidationError to 400', async () => {
    const res = handleApiError(Object.assign(new Error('bad'), { name: 'ValidationError' }))
    expect(res.status).toBe(400)
    expect((await res.json()).error).toBe('bad')
  })

  it('hides internals on unknown errors', async () => {
    const res = handleApiError(new Error('db password leaked'))
    expect(res.status).toBe(500)
    expect(JSON.stringify(await res.json())).not.toContain('db password')
  })
})

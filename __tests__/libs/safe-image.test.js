import { assertThumbnailUrl } from '@/libs/safe-image'

describe('assertThumbnailUrl', () => {
  it('allows YouTube CDN HTTPS hosts', () => {
    const url = assertThumbnailUrl('https://i.ytimg.com/vi/abc/maxresdefault.jpg')
    expect(url.hostname).toBe('i.ytimg.com')
  })

  it('rejects non-HTTPS and unknown hosts', () => {
    expect(() => assertThumbnailUrl('http://i.ytimg.com/vi/x.jpg')).toThrow(/HTTPS/)
    expect(() => assertThumbnailUrl('https://evil.example/x.jpg')).toThrow(/not allowed/)
    expect(() => assertThumbnailUrl('https://169.254.169.254/latest')).toThrow(/not allowed/)
  })
})

describe('assertThumbnailUrl with videoId', () => {
  it('requires the URL to belong to that video', () => {
    expect(() => assertThumbnailUrl('https://i.ytimg.com/vi/abcdef12345/maxresdefault.jpg', 'abcdef12345')).not.toThrow()
    expect(() => assertThumbnailUrl('https://i.ytimg.com/vi/otherVideo99/maxresdefault.jpg', 'abcdef12345')).toThrow(/does not belong/)
  })
})

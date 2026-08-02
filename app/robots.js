import { appConfig } from '@/config/app'

export default function robots() {
  const base = appConfig.siteUrl.replace(/\/$/, '')
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/dashboard', '/api/'] },
    sitemap: `${base}/sitemap.xml`,
  }
}

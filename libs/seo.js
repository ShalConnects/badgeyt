import { appConfig } from '@/config/app'

/** Build Next.js metadata from central app config */
export function buildMetadata({ title, description, image, url } = {}) {
  const baseUrl = appConfig.siteUrl
  const appName = appConfig.name
  const desc = description || appConfig.description
  const ogImage = image || `${baseUrl}${appConfig.metadata.ogImage}`

  return {
    title: title ? `${title} | ${appName}` : appConfig.metadata.title,
    description: desc,
    keywords: appConfig.metadata.keywords,
    authors: [{ name: appConfig.metadata.author }],
    icons: {
      icon: appConfig.brand.icon,
      apple: appConfig.brand.icon,
    },
    openGraph: {
      title: title || appName,
      description: desc,
      url: url || baseUrl,
      siteName: appName,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title || appName }],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: title || appName,
      description: desc,
      images: [ogImage],
    },
    robots: { index: true, follow: true },
  }
}

/** Static routes for App Router sitemap.js */
export function getSitemapEntries() {
  const base = appConfig.siteUrl.replace(/\/$/, '')
  const paths = ['', '/pricing', '/blog', '/privacy-policy', '/tos', '/auth/signin', '/auth/register']
  return paths.map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: path === '' ? 'daily' : 'weekly',
    priority: path === '' ? 1 : 0.8,
  }))
}

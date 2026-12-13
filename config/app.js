/**
 * Application configuration
 * Centralized configuration for app name, branding, URLs, and metadata
 * Update these values when using this boilerplate for a new project
 */

const name = process.env.APP_NAME || 'BadgeMilestone'
/** Shared product one-liner — SEO + landing hero/CTA */
export const productPitch =
  'Scan a channel, stamp 100K / 1M / 10M from real view counts, export PNGs, or push to videos you own.'
const description = process.env.APP_DESCRIPTION || productPitch
const siteUrl =
  process.env.SITE_URL || process.env.NEXTAUTH_URL || 'https://badgemilestone.app'
const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '')
const contactEmail = process.env.SUPPORT_EMAIL || 'hello@shalconnects.com'

export const appConfig = {
  // App Information
  name,
  description,
  shortName: process.env.APP_SHORT_NAME || name,
  slug,
  exportZipName: `${slug}.zip`,
  
  // URLs
  url: process.env.NEXTAUTH_URL || process.env.SITE_URL || 'http://localhost:3000',
  siteUrl,
  
  // Email Configuration
  fromEmail: process.env.FROM_EMAIL || contactEmail,
  adminEmail: process.env.ADMIN_EMAIL || contactEmail,
  
  // Branding
  companyName: process.env.COMPANY_NAME || name,
  supportEmail: contactEmail,
  brand: {
    logo: '/brand/badgeyt-mark.png',
    icon: '/brand/badgeyt-icon-32.png',
    googleLogo: '/brand/badgeyt-mark-120.png',
    hero: '/brand/yt-badges-hero-thumb.png',
    heroVideo: '/brand/hero-launch.mp4',
    heroPoster: '/brand/hero-launch-poster.jpg',
    demoVideo: '/brand/how-it-works.mp4',
    demoPoster: '/brand/how-it-works-poster.jpg',
    heroBadge: '/brand/yt-badges-seal-1m.png',
  },
  
  // Metadata
  metadata: {
    title: name,
    description,
    keywords:
      process.env.APP_KEYWORDS || 'youtube,thumbnails,badges,milestones,badgemilestone',
    author: process.env.APP_AUTHOR || name,
    ogImage: process.env.OG_IMAGE || '/og-image.png',
  },
  
  // Email Templates
  email: {
    welcome: {
      subject: (appName) => `Welcome to ${appName}!`,
      fromName: (companyName) => companyName || name,
    },
    leadNotification: {
      subject: (leadName) => `New Lead: ${leadName}`,
    },
  },
  
  // App URLs
  dashboardUrl: '/dashboard',
  pricingUrl: '/pricing',
  toolUrl: '/tool',

  /** Other products from the same maker (footer). */
  makerProducts: [
    { name: 'BeBetterYou', href: 'https://www.bebetteryou.online/' },
    { name: 'Balanze', href: 'https://balanze.cash/' },
    {
      name: 'Screen Time',
      href: 'https://play.google.com/store/apps/details?id=com.screentime.overlay',
    },
    {
      name: 'Dynamic Variations',
      href: 'https://wordpress.org/plugins/dynamic-variation-images/',
    },
  ],

  // Payments (NEXT_PUBLIC_* so client checkout can read defaults)
  paymentProvider: process.env.NEXT_PUBLIC_PAYMENT_PROVIDER || 'paddle',
  paddleEnv: process.env.NEXT_PUBLIC_PADDLE_ENV === 'live' ? 'live' : 'sandbox',
  paddleClientToken: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || '',
  paddlePrices: {
    pro: process.env.NEXT_PUBLIC_PADDLE_PRICE_PRO || '',
  },
  stripePrices: {
    starter: process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER || '',
    pro:
      process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO ||
      process.env.NEXT_PUBLIC_STRIPE_PRICE_ID ||
      '',
    enterprise:
      process.env.NEXT_PUBLIC_STRIPE_PRICE_ENTERPRISE ||
      process.env.NEXT_PUBLIC_STRIPE_PRICE_ID ||
      '',
  },

  // Feature Flags (optional)
  features: {
    enableBlog: process.env.ENABLE_BLOG === 'true',
    enableApiDocs: process.env.ENABLE_API_DOCS !== 'false',
  },
}

/**
 * Get app name (with fallback)
 */
export function getProPriceId() {
  if (appConfig.paymentProvider === 'paddle') return appConfig.paddlePrices.pro
  return appConfig.stripePrices.pro
}


/**
 * Get app description (with fallback)
 */
export function getAppDescription() {
  return appConfig.description
}

/**
 * Get full URL for a path
 */
export function getUrl(path = '') {
  const baseUrl = appConfig.url.replace(/\/$/, '')
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${baseUrl}${cleanPath}`
}

export default appConfig


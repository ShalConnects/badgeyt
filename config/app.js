/**
 * Application configuration
 * Centralized configuration for app name, branding, URLs, and metadata
 * Update these values when using this boilerplate for a new project
 */

export const appConfig = {
  // App Information
  name: process.env.APP_NAME || 'BadgeYT',
  description:
    process.env.APP_DESCRIPTION ||
    'Find high-view YouTube videos and export milestone badge thumbnails',
  shortName: process.env.APP_SHORT_NAME || 'BadgeYT',
  
  // URLs
  url: process.env.NEXTAUTH_URL || process.env.SITE_URL || 'http://localhost:3000',
  siteUrl: process.env.SITE_URL || process.env.NEXTAUTH_URL || 'https://badgeyt.com',
  
  // Email Configuration
  fromEmail: process.env.FROM_EMAIL || 'noreply@badgeyt.com',
  adminEmail: process.env.ADMIN_EMAIL || 'hello@badgeyt.com',
  
  // Branding
  companyName: process.env.COMPANY_NAME || 'BadgeYT',
  supportEmail: process.env.SUPPORT_EMAIL || 'hello@badgeyt.com',
  brand: {
    logoClean: '/brand/yt-badges-logo-clean.png',
    logoBold: '/brand/yt-badges-logo-bold.png',
    icon: '/brand/yt-badges-icon.png',
    hero: '/brand/yt-badges-hero-thumb.png',
    heroBadge: '/brand/yt-badges-seal-1m.png',
  },
  
  // Metadata
  metadata: {
    title: process.env.APP_NAME || 'BadgeYT',
    description:
      process.env.APP_DESCRIPTION ||
      'Find high-view YouTube videos and export milestone badge thumbnails',
    keywords: process.env.APP_KEYWORDS || 'youtube,thumbnails,badges,milestones,badgeyt',
    author: process.env.APP_AUTHOR || 'BadgeYT',
    ogImage: process.env.OG_IMAGE || '/og-image.png',
  },
  
  // Email Templates
  email: {
    welcome: {
      subject: (appName) => `Welcome to ${appName}!`,
      fromName: (companyName) => companyName || 'BadgeYT',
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
  paymentProvider: process.env.NEXT_PUBLIC_PAYMENT_PROVIDER || 'stripe',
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
export function getAppName() {
  return appConfig.name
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


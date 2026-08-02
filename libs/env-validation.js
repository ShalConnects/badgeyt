/**
 * Environment variable validation
 * Validates required environment variables on startup
 */

const requiredEnvVars = [
  'MONGODB_URI',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
]

const optionalEnvVars = [
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GITHUB_ID',
  'GITHUB_SECRET',
  'STRIPE_SECRET_KEY',
  'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'NEXT_PUBLIC_STRIPE_PRICE_ID',
  'NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_URL',
  'LEMONSQUEEZY_WEBHOOK_SECRET',
  'LEMONSQUEEZY_API_KEY',
  'NEXT_PUBLIC_PAYMENT_PROVIDER',
  'RESEND_API_KEY',
  'FROM_EMAIL',
  'ADMIN_EMAIL',
  'OPENAI_API_KEY',
  'YOUTUBE_API_KEY',
  'SITE_URL',
  'NEXT_PUBLIC_SENTRY_DSN',
  'REDIS_URL',
]

export function validateEnv() {
  const missing = []
  const warnings = []

  // Check required variables
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      missing.push(envVar)
    }
  }

  // Check optional but recommended variables
  for (const envVar of optionalEnvVars) {
    if (!process.env[envVar]) {
      warnings.push(envVar)
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please check your .env.local file and ensure all required variables are set.'
    )
  }

  if (warnings.length > 0 && process.env.NODE_ENV === 'development') {
    console.warn(
      `Warning: Optional environment variables not set: ${warnings.join(', ')}\n` +
      'Some features may not work without these variables.'
    )
  }

  return true
}

// Skip hard-fail during `next build` (page data collection has no runtime secrets yet).
const isBuild =
  process.env.NEXT_PHASE === 'phase-production-build' ||
  process.env.npm_lifecycle_event === 'build'

if (typeof window === 'undefined' && !isBuild) {
  try {
    validateEnv()
  } catch (error) {
    if (process.env.NODE_ENV === 'production') {
      throw error
    }
    console.warn('Environment validation warning:', error.message)
  }
}


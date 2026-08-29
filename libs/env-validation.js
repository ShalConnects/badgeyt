/**
 * Environment variable validation
 * Validates required environment variables on startup
 */

const requiredEnvVars = [
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
]

function hasSupabase() {
  return Boolean(
    (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL) &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  )
}

const optionalEnvVars = [
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GITHUB_ID',
  'GITHUB_SECRET',
  'NEXT_PUBLIC_PAYMENT_PROVIDER',
  'NEXT_PUBLIC_PADDLE_ENV',
  'NEXT_PUBLIC_PADDLE_PRICE_PRO',
  'NEXT_PUBLIC_PADDLE_CLIENT_TOKEN',
  'PADDLE_API_KEY',
  'PADDLE_WEBHOOK_SECRET',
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
  'MONGODB_URI',
  'NEXT_PUBLIC_SUPABASE_URL',
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
]

export function validateEnv() {
  const missing = []
  const warnings = []

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) missing.push(envVar)
  }
  if (!hasSupabase()) {
    missing.push('SUPABASE_URL+SUPABASE_SERVICE_ROLE_KEY')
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


/** @type {import('next').NextConfig} */
const nextConfig = {
  // Badge exports read the bundled fonts at runtime; serverless bundles don't include /public by default.
  experimental: { outputFileTracingIncludes: { '/api/**/*': ['./public/fonts/**/*'] } },
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: 'localhost' },
      { protocol: 'https', hostname: 'i.ytimg.com' },
      { protocol: 'https', hostname: 'yt3.ggpht.com' },
      { protocol: 'https', hostname: 'yt3.googleusercontent.com' },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ]
  },
  async redirects() {
    // Canonical host is controlled in Vercel Domains (prefer apex).
    // Do not redirect www↔apex here — that fights Vercel and causes loops.
    const canonical = 'https://badgemilestone.app/:path*'
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.badgeyt.com' }],
        destination: canonical,
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'badgeyt.com' }],
        destination: canonical,
        permanent: true,
      },
    ]
  },
}

// Sentry only when DSN is configured (keeps local/CI builds lean)
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  const { withSentryConfig } = require('@sentry/nextjs')
  module.exports = withSentryConfig(
    nextConfig,
    {
      silent: true,
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
    },
    {
      widenClientFileUpload: true,
      transpileClientSDK: true,
      tunnelRoute: '/monitoring',
      hideSourceMaps: true,
      disableLogger: true,
      automaticVercelMonitors: true,
    }
  )
} else {
  module.exports = nextConfig
}

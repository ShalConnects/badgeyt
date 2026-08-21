/** @type {import('next').NextConfig} */
const nextConfig = {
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
    const apex = 'https://badgemilestone.app/:path*'
    // Keep google*.html reachable on www — Search Console HTML verify fails on 301.
    const notGoogleHtml = '/:path((?!google[^/]+\\.html$).*)'
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.badgeyt.com' }],
        destination: apex,
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'badgeyt.com' }],
        destination: apex,
        permanent: true,
      },
      {
        source: notGoogleHtml,
        has: [{ type: 'host', value: 'www.badgemilestone.app' }],
        destination: apex,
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

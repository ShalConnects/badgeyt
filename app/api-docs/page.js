import Link from 'next/link'
import { notFound } from 'next/navigation'
import { appConfig } from '@/config/app'

export const metadata = { title: 'API docs' }

/** Lightweight docs entry — OpenAPI JSON at /api/docs (no swagger-ui bundle). */
export default function ApiDocsPage() {
  const enabled =
    process.env.NODE_ENV === 'production'
      ? process.env.ENABLE_API_DOCS === 'true'
      : appConfig.features.enableApiDocs
  if (!enabled) notFound()

  return (
    <div className="page-x mx-auto max-w-lg py-16">
      <h1 className="text-2xl font-extrabold tracking-tight">API documentation</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        OpenAPI spec is available as JSON (Swagger UI is not bundled in production).
      </p>
      <Link
        href="/api/docs"
        className="mt-6 inline-flex text-sm font-semibold text-primary underline-offset-2 hover:underline"
      >
        View /api/docs →
      </Link>
    </div>
  )
}

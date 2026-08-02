import Link from 'next/link'
import { appConfig } from '@/config/app'

/** Vector mark — ink frame + Signal corner */
function BrandMark({ className = 'h-6 w-6' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="3"
        y="6.5"
        width="26"
        height="19"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M13.25 13.5v7l6.75-3.5-6.75-3.5Z" fill="currentColor" />
      <rect x="22.5" y="3.5" width="6.5" height="6.5" rx="1.25" className="fill-primary" />
    </svg>
  )
}

/**
 * Shared brand lockup. `clean`/`bold` → mark + wordmark; `icon` → mark only.
 * Raster paths in appConfig.brand stay for favicon / OG.
 */
export default function BrandLogo({
  variant = 'clean',
  href = '/',
  className = '',
  markClassName = 'h-6 w-6',
  wordmarkClassName = 'text-xl',
  tone = 'default',
}) {
  const label = appConfig.shortName || appConfig.name
  const [lead, ...rest] = label.split(/\s+/)
  const trail = rest.join(' ')
  const iconOnly = variant === 'icon'
  const inverse = tone === 'inverse'

  const content = (
    <span
      className={`inline-flex items-center gap-2 ${inverse ? 'text-white' : 'text-foreground'} ${className}`.trim()}
    >
      <BrandMark className={`shrink-0 ${markClassName}`} />
      {!iconOnly && (
        <span className={`font-sans font-extrabold leading-none tracking-tight ${wordmarkClassName}`}>
          <span>{lead}</span>
          {trail ? (
            <span className={inverse ? 'text-white/65' : 'text-muted-foreground'}> {trail}</span>
          ) : null}
        </span>
      )}
    </span>
  )

  if (!href) return content

  return (
    <Link href={href} className="inline-flex shrink-0 items-center" aria-label={label}>
      {content}
    </Link>
  )
}

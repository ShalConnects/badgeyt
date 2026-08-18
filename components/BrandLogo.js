import Image from 'next/image'
import Link from 'next/link'
import { appConfig } from '@/config/app'

/** Raster mark from appConfig.brand — favicon / OAuth sizes generated in scripts/export-brand-assets.mjs */
function BrandMark({ className = 'h-6 w-6' }) {
  return (
    <Image
      src={appConfig.brand.logo}
      alt=""
      width={512}
      height={512}
      className={`shrink-0 rounded-md object-contain ${className}`}
      aria-hidden
    />
  )
}

/**
 * Shared brand lockup. `clean`/`bold` → mark + wordmark; `icon` → mark only.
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
      <BrandMark className={markClassName} />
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

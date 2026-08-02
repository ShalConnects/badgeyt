import Link from 'next/link'

/** Primary CTA — solid Signal red */
export default function ButtonGradient({ href, children, className = '' }) {
  return (
    <Link href={href} className={`btn-primary ${className}`.trim()}>
      {children}
    </Link>
  )
}

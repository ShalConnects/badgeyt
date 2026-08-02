import Link from 'next/link'

export default function ButtonSupport({ children = 'Get Support', className = '' }) {
  return (
    <Link 
      href="/contact"
      className={`px-4 py-2 border border-border rounded-md hover:bg-muted transition-colors ${className}`}
    >
      {children}
    </Link>
  )
}

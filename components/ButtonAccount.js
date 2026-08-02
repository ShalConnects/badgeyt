'use client'

import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'

export default function ButtonAccount() {
  const { data: session } = useSession()

  return (
    <div className="flex items-center space-x-4">
      <Link 
        href="/dashboard"
        className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
      >
        Dashboard
      </Link>
      <button
        onClick={() => signOut()}
        className="px-4 py-2 border border-border rounded-md hover:bg-muted transition-colors"
      >
        Sign Out
      </button>
    </div>
  )
}

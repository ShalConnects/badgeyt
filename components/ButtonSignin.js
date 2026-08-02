'use client'

import Link from 'next/link'
import { signIn, signOut, useSession } from 'next-auth/react'

const ghost =
  'inline-flex h-9 items-center rounded-md px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50 sm:px-3'

export default function ButtonSignin() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return (
      <span className={`${ghost} text-muted-foreground/50`} aria-hidden>
        ···
      </span>
    )
  }

  if (session) {
    return (
      <div className="flex items-center gap-1">
        <Link href="/dashboard" className={ghost}>
          Dashboard
        </Link>
        <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className={ghost}>
          Sign out
        </button>
      </div>
    )
  }

  return (
    <button type="button" onClick={() => signIn('google', { callbackUrl: '/tool' })} className={ghost}>
      Sign in
    </button>
  )
}

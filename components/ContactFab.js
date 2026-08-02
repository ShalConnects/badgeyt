'use client'

import { Mail } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { appConfig } from '@/config/app'

/** Floating contact — Pro users only. */
export default function ContactFab() {
  const { data: session, status } = useSession()
  if (status !== 'authenticated' || !session?.user?.hasAccess) return null

  const href = `mailto:${appConfig.supportEmail}?subject=${encodeURIComponent(
    `${appConfig.shortName} support`
  )}`

  return (
    <a
      href={href}
      aria-label="Contact us"
      title="Contact us"
      className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <Mail className="h-5 w-5" aria-hidden />
    </a>
  )
}

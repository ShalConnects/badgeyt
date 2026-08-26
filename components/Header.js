'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { appConfig } from '@/config/app'
import BrandLogo from '@/components/BrandLogo'
import ButtonSignin from '@/components/ButtonSignin'
import ButtonGradient from '@/components/ButtonGradient'
import { marketing } from '@/config/marketing'

const nav = [
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/#faq', label: 'FAQ' },
]

export default function Header() {
  const { status } = useSession()

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="page-x mx-auto flex h-14 max-w-7xl items-center gap-3 sm:gap-6">
        <BrandLogo wordmarkClassName="text-sm font-extrabold sm:text-base" />

        <nav className="ml-2 hidden items-center gap-5 text-sm text-muted-foreground md:flex">
          {nav.map(({ href, label }) => (
            <Link key={href} href={href} className="transition-colors hover:text-foreground">
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <ButtonSignin />
          {status === 'unauthenticated' && (
            <ButtonGradient href={appConfig.toolUrl} className="h-9 px-3 text-sm sm:px-3.5">
              {marketing.hero.ctaLabel}
            </ButtonGradient>
          )}
        </div>
      </div>
    </header>
  )
}

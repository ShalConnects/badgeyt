'use client'

import { usePathname } from 'next/navigation'
import { SessionProvider } from 'next-auth/react'
import Header from './Header'
import Footer from './Footer'
import ContactFab from './ContactFab'

export default function LayoutClient({ children }) {
  const pathname = usePathname()
  const isAuth = pathname?.startsWith('/auth')

  if (isAuth) {
    return <SessionProvider>{children}</SessionProvider>
  }

  return (
    <SessionProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <ContactFab />
    </SessionProvider>
  )
}

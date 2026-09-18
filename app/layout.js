import './globals.css'
import { Bricolage_Grotesque, Noto_Sans_Bengali } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import LayoutClient from '@/components/LayoutClient'
import { buildMetadata } from '@/libs/seo'
import '@/libs/env-validation'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-sans',
})

const notoBengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  weight: ['700', '800', '900'],
  variable: '--font-bn',
})

export const metadata = buildMetadata()

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${notoBengali.variable}`}>
      <body className="font-sans">
        <LayoutClient>{children}</LayoutClient>
        <Analytics />
      </body>
    </html>
  )
}

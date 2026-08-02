import Link from 'next/link'
import { Heart } from 'lucide-react'
import BrandLogo from '@/components/BrandLogo'
import { appConfig } from '@/config/app'

const legalLinks = [
  { href: '/privacy-policy', label: 'Privacy' },
  { href: '/tos', label: 'Terms' },
]

export default function Footer() {
  const year = new Date().getFullYear()
  const products = appConfig.makerProducts || []

  return (
    <footer className="border-t border-border bg-secondary">
      <div className="page-x mx-auto grid max-w-7xl gap-8 py-10 sm:py-12 md:grid-cols-5">
        <div className="min-w-0 md:col-span-3">
          <BrandLogo wordmarkClassName="text-base font-extrabold sm:text-lg" />
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Milestone badges for YouTube thumbnails: scan, stamp, export then push. Go!
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Legal</p>
          <nav className="mt-3 flex flex-col gap-2 text-sm">
            {legalLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-foreground/90 transition-colors hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        {products.length > 0 && (
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              More from this maker
            </p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {products.map(({ name, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground/90 underline-offset-2 transition-colors hover:text-foreground hover:underline"
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="border-t border-border">
        <div className="page-x mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 py-5 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <p>
            © {year} {appConfig.shortName}
          </p>
          <p className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 sm:justify-end">
            Made with
            <Heart className="h-3.5 w-3.5 fill-primary text-primary" aria-hidden />
            by{' '}
            <a
              href="https://shalconnects.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline-offset-2 hover:underline"
            >
              ShalConnects
            </a>
            <span aria-hidden>·</span>
            <a
              href={`mailto:${appConfig.supportEmail}`}
              className="underline-offset-2 hover:underline"
            >
              {appConfig.supportEmail}
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}

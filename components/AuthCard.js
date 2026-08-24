import BrandLogo from '@/components/BrandLogo'
import { authCopy } from '@/config/auth'

export default function AuthCard({ title, subtitle, children, footer }) {
  const { panel } = authCopy

  return (
    <main className="min-h-screen lg:grid lg:grid-cols-2">
      <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
        <div className="w-full max-w-sm space-y-6">
          <BrandLogo href="/" className="lg:hidden" markClassName="h-7 w-7" wordmarkClassName="text-xl" />
          <header className="space-y-1">
            {title ? <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1> : null}
            {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
          </header>
          <div className="space-y-5">{children}</div>
          {footer}
        </div>
      </div>

      <aside className="hidden flex-col justify-center bg-foreground p-10 text-background xl:p-14 lg:flex">
        <div className="space-y-8">
          <BrandLogo href="/" tone="inverse" markClassName="h-7 w-7" wordmarkClassName="text-2xl" />
          <div className="space-y-3">
            <h2 className="max-w-sm text-2xl font-extrabold leading-tight tracking-tight text-white xl:text-3xl">
              {panel.headline}
            </h2>
            {panel.subtitle ? (
              <p className="max-w-sm text-sm text-white/65">{panel.subtitle}</p>
            ) : null}
          </div>
          <ul className="space-y-2.5 text-sm text-white/80">
            {panel.bullets.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </main>
  )
}

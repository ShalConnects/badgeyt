import Image from 'next/image'
import Link from 'next/link'
import ButtonGradient from './ButtonGradient'
import SocialProof from './SocialProof'
import { appConfig } from '@/config/app'
import { marketing } from '@/config/marketing'

const { hero } = marketing

export default function Hero() {
  return (
    <section id="hero" className="border-b border-border py-10 sm:py-14 lg:py-20">
      <div className="page-x mx-auto grid max-w-7xl items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="motion-safe:animate-hero-rise lg:col-span-5">
          <h1 className="display-title leading-[1.08] tracking-[-0.03em]">
            {hero.title} <span className="highlight-mark">{hero.highlight}</span>
          </h1>
          <p className="mt-4 max-w-md text-base text-muted-foreground sm:mt-5 sm:text-lg">
            {hero.subtitle}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
            <ButtonGradient href={hero.ctaHref}>{hero.ctaLabel}</ButtonGradient>
            <Link
              href={hero.secondaryHref}
              className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {hero.secondaryLabel}
            </Link>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{hero.urgency}</p>
          <div className="mt-6">
            <SocialProof count={hero.proofCount} label={hero.proofLabel} />
          </div>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <div className="relative aspect-video overflow-hidden rounded-lg bg-secondary shadow-[0_20px_50px_-24px_rgba(0,0,0,0.45)] ring-1 ring-black/5">
            <Image
              src={appConfig.brand.hero}
              alt="Creator pointing at a 1 Million views milestone badge on a thumbnail"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-center motion-safe:animate-hero-zoom"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-transparent"
              aria-hidden
            />
          </div>
          <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground sm:text-xs sm:tracking-[0.18em]">
            scan → stamp → export then push
          </p>
        </div>
      </div>
    </section>
  )
}

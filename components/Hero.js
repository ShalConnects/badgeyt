'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { Play } from 'lucide-react'
import ButtonGradient from './ButtonGradient'
import { appConfig } from '@/config/app'
import { marketing } from '@/config/marketing'

const { hero } = marketing

export default function Hero() {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  const handlePlayClick = () => {
    const el = videoRef.current
    if (!el) return
    el.play().catch(() => {})
  }

  return (
    <section id="hero" className="border-b border-border py-10 sm:py-14 lg:py-20">
      <div className="page-x mx-auto flex max-w-7xl flex-col gap-8 sm:gap-12">
        <div className="motion-safe:animate-hero-rise mx-auto w-full max-w-3xl text-center">
          <h1 className="display-title leading-[1.08] tracking-[-0.03em]">
            {hero.title}{' '}
            <span className="highlight-mark">{hero.highlight}</span>{' '}
            {hero.titleAfter}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:mt-5 sm:text-lg">
            {hero.subtitle}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-4">
            <ButtonGradient href={hero.ctaHref}>{hero.ctaLabel}</ButtonGradient>
            <Link
              href={hero.secondaryHref}
              className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {hero.secondaryLabel}
            </Link>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{hero.urgency}</p>
        </div>

        <div className="mx-auto min-w-0 w-[94%] sm:w-[90%] md:w-[80%] lg:w-[70%]">
          <div className="relative aspect-video overflow-hidden rounded-md bg-secondary shadow-[0_16px_40px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/5 sm:rounded-lg sm:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.45)]">
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full scale-[1.15] object-cover object-[55%_55%] sm:scale-[1.12] sm:object-center"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={appConfig.brand.heroPoster}
              aria-label="BadgeMilestone demo: scan a channel, stamp a milestone badge, export or push"
              onPlaying={() => setPlaying(true)}
            >
              <source src={appConfig.brand.heroVideo} type="video/mp4" />
            </video>

            <button
              type="button"
              onClick={handlePlayClick}
              aria-label="Play demo video"
              className={`absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-300 ${
                playing
                  ? 'pointer-events-none opacity-0'
                  : 'opacity-100'
              }`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 text-white shadow-lg ring-1 ring-white/25 backdrop-blur-sm sm:h-16 sm:w-16">
                <Play className="ml-0.5 h-5 w-5 fill-current sm:h-7 sm:w-7" aria-hidden />
              </span>
            </button>
          </div>
          <p className="mt-3 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground sm:text-xs sm:tracking-[0.18em]">
            scan → stamp → export then push
          </p>
        </div>
      </div>
    </section>
  )
}

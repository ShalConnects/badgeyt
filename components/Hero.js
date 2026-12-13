import Link from 'next/link'
import ButtonGradient from './ButtonGradient'
import DemoVideo from './DemoVideo'
import { appConfig } from '@/config/app'
import { marketing } from '@/config/marketing'

const { hero } = marketing

export default function Hero() {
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
          <DemoVideo
            src={appConfig.brand.heroVideo}
            poster={appConfig.brand.heroPoster}
            label="BadgeMilestone demo: scan a channel, stamp a milestone badge, export or push"
            videoClassName="scale-[1.15] object-[55%_55%] sm:scale-[1.12] sm:object-center"
          />
          <p className="mt-3 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground sm:text-xs sm:tracking-[0.18em]">
            scan → stamp → export then push
          </p>
        </div>
      </div>
    </section>
  )
}

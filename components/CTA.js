import ButtonGradient from './ButtonGradient'
import Section from './Section'
import { marketing } from '@/config/marketing'

const { cta } = marketing

export default function CTA() {
  return (
    <Section className="border-t border-border">
      <div className="max-w-2xl">
        <h2 className="display-title">{cta.title}</h2>
        <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">{cta.subtitle}</p>
        <ButtonGradient href={cta.ctaHref} className="mt-8">
          {cta.ctaLabel}
        </ButtonGradient>
        <p className="mt-4 text-sm text-muted-foreground">{cta.note}</p>
      </div>
    </Section>
  )
}

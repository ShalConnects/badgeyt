import ButtonCheckout from './ButtonCheckout'
import ButtonGradient from './ButtonGradient'
import Section from './Section'
import { appConfig } from '@/config/app'
import { marketing } from '@/config/marketing'

const { pricing } = marketing

function Check() {
  return (
    <svg className="mt-0.5 h-4 w-4 shrink-0 text-primary" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3.5 8.5l3 3 6-7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Pricing() {
  const provider = appConfig.paymentProvider

  return (
    <Section id="pricing" muted>
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="whitespace-nowrap text-[clamp(1.05rem,3.6vw,3rem)] font-extrabold tracking-tight">
          {pricing.title}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg">
          {pricing.subtitle}
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:mt-14 md:grid-cols-2 md:gap-6">
        {pricing.plans.map((plan) => (
          <div
            key={plan.key}
            className={`relative flex flex-col rounded-lg border p-6 sm:p-8 ${
              plan.popular
                ? 'border-primary bg-background shadow-sm'
                : 'border-border bg-background'
            }`}
          >
            {plan.popular ? (
              <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-0.5 text-xs font-semibold text-primary-foreground">
                Recommended
              </span>
            ) : null}

            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-xl font-bold tracking-tight">{plan.name}</h3>
              {plan.popular ? (
                <span className="text-xs font-medium text-muted-foreground">Most creators</span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>

            <p className="mt-6 flex items-end gap-1">
              <span className="text-4xl font-extrabold tracking-tight sm:text-5xl">{plan.price}</span>
              {plan.period ? (
                <span className="mb-1 text-base text-muted-foreground">{plan.period}</span>
              ) : (
                <span className="mb-1 text-base text-muted-foreground">forever</span>
              )}
            </p>

            <ul className="mt-8 flex-1 space-y-3 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2.5 text-foreground/90">
                  <Check />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            {plan.key === 'starter' ? (
              <ButtonGradient href={appConfig.toolUrl} className="mt-8 w-full">
                {plan.cta}
              </ButtonGradient>
            ) : (
              <ButtonCheckout
                priceId={appConfig.stripePrices.pro}
                provider={provider}
                className="btn-primary mt-8 w-full"
              >
                {plan.cta}
              </ButtonCheckout>
            )}
          </div>
        ))}
      </div>

      {pricing.note ? (
        <p className="mx-auto mt-8 max-w-2xl text-center text-xs text-muted-foreground sm:text-sm">
          {pricing.note}
        </p>
      ) : null}
    </Section>
  )
}

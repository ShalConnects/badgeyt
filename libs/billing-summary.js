import { appConfig } from '@/config/app'

const PROVIDER_LABEL = {
  paddle: 'Paddle',
  stripe: 'Stripe',
  lemonsqueezy: 'Lemon Squeezy',
}

const PORTAL_PROVIDERS = new Set(['paddle', 'stripe'])

export function billingCustomerId(user, provider = appConfig.paymentProvider) {
  if (provider === 'paddle') return user?.paddleCustomerId || null
  if (provider === 'lemonsqueezy') return user?.lsCustomerId || null
  return user?.stripeCustomerId || null
}

/** Display-only billing fields from an already-loaded user row. */
export function billingSummary(user) {
  const provider = appConfig.paymentProvider
  const hasAccess = Boolean(user?.hasAccess)
  const hasCustomer = Boolean(billingCustomerId(user, provider))
  const status =
    user?.subscriptionStatus && user.subscriptionStatus !== 'none'
      ? user.subscriptionStatus
      : null

  const rows = [
    {
      label: 'Plan',
      value: hasAccess ? (status ? 'Pro' : 'Pro / active') : 'Free',
      emphasize: !hasAccess,
    },
    {
      label: 'Provider',
      value: hasCustomer ? PROVIDER_LABEL[provider] || provider : hasAccess ? 'Manual' : PROVIDER_LABEL[provider] || provider,
    },
  ]
  if (status) rows.push({ label: 'Status', value: status })

  return {
    rows,
    hasAccess,
    canManage: PORTAL_PROVIDERS.has(provider) && hasCustomer,
    supportHref:
      hasAccess && !hasCustomer
        ? `mailto:${appConfig.supportEmail}?subject=${encodeURIComponent('Billing')}`
        : null,
  }
}

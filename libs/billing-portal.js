import { appConfig } from '@/config/app'
import { billingCustomerId } from '@/libs/billing-summary'
import { createCustomerPortalSession } from '@/libs/paddle'
import { createPortalSession as createStripePortalSession } from '@/libs/stripe'

function validationError(message) {
  const err = new Error(message)
  err.name = 'ValidationError'
  return err
}

/** Provider-agnostic hosted billing portal URL (do not cache). */
export async function createBillingPortalUrl(user) {
  const provider = appConfig.paymentProvider
  const customerId = billingCustomerId(user, provider)
  if (!customerId) throw validationError('No billing customer on this account')

  if (provider === 'paddle') {
    return createCustomerPortalSession(customerId, user.subscriptionId)
  }
  if (provider === 'stripe') {
    const session = await createStripePortalSession(customerId)
    if (!session?.url) throw new Error('Stripe portal URL missing')
    return session.url
  }

  throw validationError('Billing portal is not available for this payment provider')
}

import { findUserById, findUser, updateUser, deleteUserById } from '@/libs/db/users'
import { deleteProjectsForUser } from '@/libs/db/projects'
import { stripe } from '@/libs/stripe'
import { cancelLemonSubscription } from '@/libs/lemonsqueezy'
import { cancelPaddleSubscription } from '@/libs/paddle'
import { logError, logInfo } from '@/libs/logger'
import { appConfig } from '@/config/app'

export async function hardDeleteUser(userId) {
  await deleteProjectsForUser(userId)
  await deleteUserById(userId)
  logInfo('account hard-deleted', { userId: String(userId) })
}

async function stripePeriodEnd(user) {
  let subId = user.subscriptionId
  if (!subId && user.stripeCustomerId) {
    const list = await stripe.subscriptions.list({
      customer: user.stripeCustomerId,
      status: 'active',
      limit: 1,
    })
    subId = list.data[0]?.id
  }
  if (!subId) return null
  const sub = await stripe.subscriptions.update(subId, { cancel_at_period_end: true })
  return new Date(sub.current_period_end * 1000)
}

/** Only live subscriptions need cancelling — an already-cancelled one would make the provider call fail. */
const isRecurringPaid = (user) => ['active', 'trialing', 'past_due'].includes(user.subscriptionStatus)

export async function requestAccountDeletion(userId, confirmation) {
  if (confirmation !== 'DELETE') {
    const err = new Error('Type DELETE to confirm')
    err.name = 'ValidationError'
    throw err
  }

  const user = await findUserById(userId)
  if (!user) {
    const err = new Error('User not found')
    err.name = 'ValidationError'
    throw err
  }

  if (user.pendingDeletion) {
    return {
      mode: 'scheduled',
      deletionScheduledAt: user.deletionScheduledAt,
    }
  }

  if (!isRecurringPaid(user)) {
    await hardDeleteUser(userId)
    return { mode: 'immediate' }
  }

  let deletionScheduledAt = null
  try {
    if (appConfig.paymentProvider === 'paddle' && user.subscriptionId) {
      deletionScheduledAt = await cancelPaddleSubscription(user.subscriptionId)
    } else if (user.subscriptionId || user.stripeCustomerId) {
      deletionScheduledAt = await stripePeriodEnd(user)
    } else if (user.lsSubscriptionId) {
      deletionScheduledAt = await cancelLemonSubscription(user.lsSubscriptionId)
    }
  } catch (error) {
    logError('billing cancel failed during account delete', error)
    throw new Error(
      `Could not cancel subscription. Try again or email ${appConfig.supportEmail}`
    )
  }

  if (!deletionScheduledAt) {
    await hardDeleteUser(userId)
    return { mode: 'immediate' }
  }

  await updateUser(
    { id: userId },
    {
      pendingDeletion: true,
      deletionScheduledAt: deletionScheduledAt.toISOString(),
      subscriptionStatus: 'canceled',
    }
  )

  return { mode: 'scheduled', deletionScheduledAt }
}

export async function hardDeleteIfPending(filter) {
  const user = await findUser(filter)
  if (!user?.pendingDeletion) return false
  await hardDeleteUser(user.id)
  return true
}

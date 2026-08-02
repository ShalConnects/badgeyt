import { connectDB } from '@/libs/mongo'
import User from '@/models/User'
import YtProject from '@/models/YtProject'
import { stripe } from '@/libs/stripe'
import { cancelLemonSubscription } from '@/libs/lemonsqueezy'
import { logError, logInfo } from '@/libs/logger'

/** Wipe user + projects. Does not touch live YouTube thumbnails. */
export async function hardDeleteUser(userId) {
  await connectDB()
  await YtProject.deleteMany({ userId })
  await User.deleteOne({ _id: userId })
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

function isRecurringPaid(user) {
  return (
    user.subscriptionStatus === 'active' ||
    Boolean(user.subscriptionId) ||
    Boolean(user.lsSubscriptionId)
  )
}

/**
 * Free / non-recurring → immediate hard delete.
 * Recurring paid → cancel at period end, schedule wipe.
 */
export async function requestAccountDeletion(userId, confirmation) {
  if (confirmation !== 'DELETE') {
    const err = new Error('Type DELETE to confirm')
    err.name = 'ValidationError'
    throw err
  }

  await connectDB()
  const user = await User.findById(userId)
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
    if (user.subscriptionId || user.stripeCustomerId) {
      deletionScheduledAt = await stripePeriodEnd(user)
    } else if (user.lsSubscriptionId) {
      deletionScheduledAt = await cancelLemonSubscription(user.lsSubscriptionId)
    }
  } catch (error) {
    logError('billing cancel failed during account delete', error)
    throw new Error('Could not cancel subscription. Try again or email hello@badgeyt.com')
  }

  if (!deletionScheduledAt) {
    // Paid flag but no cancelable sub — wipe now rather than orphan billing
    await hardDeleteUser(userId)
    return { mode: 'immediate' }
  }

  await User.findByIdAndUpdate(userId, {
    pendingDeletion: true,
    deletionScheduledAt,
    subscriptionStatus: 'canceled',
  })

  return { mode: 'scheduled', deletionScheduledAt }
}

/** Webhook helper: finish wipe if user asked to delete */
export async function hardDeleteIfPending(filter) {
  await connectDB()
  const user = await User.findOne(filter).select('_id pendingDeletion')
  if (!user?.pendingDeletion) return false
  await hardDeleteUser(user._id)
  return true
}

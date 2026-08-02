import { connectDB } from '@/libs/mongo'
import User from '@/models/User'
import { FREE_PNG_LIFETIME } from '@/config/plans'

export { FREE_PNG_LIFETIME }

export async function getEntitlement(userId) {
  await connectDB()
  const user = await User.findById(userId).select('hasAccess pngExportCount').lean()
  const hasAccess = Boolean(user?.hasAccess)
  const pngExportCount = user?.pngExportCount || 0
  return {
    hasAccess,
    pngExportCount,
    pngLimit: hasAccess ? null : FREE_PNG_LIFETIME,
    pngRemaining: hasAccess ? null : Math.max(0, FREE_PNG_LIFETIME - pngExportCount),
  }
}

export async function assertPro(userId) {
  const { hasAccess } = await getEntitlement(userId)
  if (hasAccess) return
  const err = new Error('Pro required — upgrade to unlock ZIP and YouTube push')
  err.name = 'ValidationError'
  throw err
}

/** Atomically reserve n free PNG slots (no-op for Pro). */
export async function consumeFreePngs(userId, n = 1) {
  await connectDB()
  const pro = await User.findOne({ _id: userId, hasAccess: true }).select('_id').lean()
  if (pro) return { remaining: null }

  const updated = await User.findOneAndUpdate(
    {
      _id: userId,
      hasAccess: { $ne: true },
      $expr: {
        $lte: [{ $add: [{ $ifNull: ['$pngExportCount', 0] }, n] }, FREE_PNG_LIFETIME],
      },
    },
    { $inc: { pngExportCount: n } },
    { new: true }
  ).select('pngExportCount')

  if (!updated) {
    const exists = await User.exists({ _id: userId })
    const err = new Error(
      exists
        ? `Free plan includes ${FREE_PNG_LIFETIME} PNG exports (lifetime). Upgrade to Pro.`
        : 'User not found'
    )
    err.name = 'ValidationError'
    throw err
  }
  return { remaining: FREE_PNG_LIFETIME - (updated.pngExportCount || 0) }
}

/** Undo a free-tier reservation after a failed compose. */
export async function refundFreePngs(userId, n = 1) {
  await connectDB()
  await User.findOneAndUpdate(
    { _id: userId, hasAccess: { $ne: true }, pngExportCount: { $gte: n } },
    { $inc: { pngExportCount: -n } }
  )
}

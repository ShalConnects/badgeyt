import {
  findUserById,
  consumeFreePngsRpc,
  refundFreePngsRpc,
  userExists,
} from '@/libs/db/users'
import { FREE_PNG_LIFETIME } from '@/config/plans'

export { FREE_PNG_LIFETIME }

export async function getEntitlement(userId) {
  const user = await findUserById(userId)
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
  const err = new Error('Pro required — upgrade to unlock ZIP, YouTube push, and cloud saves')
  err.name = 'ValidationError'
  throw err
}

export async function consumeFreePngs(userId, n = 1) {
  const result = await consumeFreePngsRpc(userId, n, FREE_PNG_LIFETIME)
  if (result === -1) return { remaining: null }
  if (result == null) {
    const exists = await userExists(userId)
    const err = new Error(
      exists
        ? `Free plan includes ${FREE_PNG_LIFETIME} PNG exports (lifetime). Upgrade to Pro.`
        : 'User not found'
    )
    err.name = 'ValidationError'
    throw err
  }
  return { remaining: FREE_PNG_LIFETIME - result }
}

export async function refundFreePngs(userId, n = 1) {
  await refundFreePngsRpc(userId, n)
}

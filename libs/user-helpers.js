import { createUser, findUserByEmail, updateUser, findUser } from '@/libs/db/users'
import { hashPassword } from './password'
import { logError } from './logger'

/** Shared entitlement update for Stripe / Lemon Squeezy webhooks */
export async function setUserAccess(filter, update) {
  try {
    return await updateUser(filter, update)
  } catch (error) {
    logError('setUserAccess failed', error)
    return null
  }
}

export async function createUserWithPassword(email, password, name) {
  try {
    const normalized = email.toLowerCase().trim()
    const existingUser = await findUserByEmail(normalized)
    if (existingUser) throw new Error('User already exists')

    const hashedPassword = await hashPassword(password)
    return await createUser({
      email: normalized,
      password: hashedPassword,
      name: name || normalized.split('@')[0],
    })
  } catch (error) {
    logError('Error creating user with password', error)
    throw error
  }
}

export async function updateUserPassword(userId, newPassword) {
  try {
    const hashedPassword = await hashPassword(newPassword)
    return await updateUser({ id: userId }, { password: hashedPassword })
  } catch (error) {
    logError('Error updating user password', error)
    throw error
  }
}

export { findUser }

'use client'

import { signIn } from 'next-auth/react'
import { appConfig } from '@/config/app'

/** Password sign-in; throws on failure, then navigates. */
export async function signInWithPassword(email, password, callbackUrl = appConfig.dashboardUrl) {
  const res = await signIn('credentials', { email, password, redirect: false, callbackUrl })
  if (res?.error) throw new Error('Invalid email or password')
  window.location.assign(res.url || callbackUrl)
}

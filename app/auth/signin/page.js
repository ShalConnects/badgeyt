'use client'

import { useState } from 'react'
import Link from 'next/link'
import AuthCard from '@/components/AuthCard'
import AuthField from '@/components/auth/AuthField'
import OAuthButtons from '@/components/auth/OAuthButtons'
import { signInWithPassword } from '@/components/auth/actions'
import { btnPrimary } from '@/components/auth/styles'

export default function SignInPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await signInWithPassword(email, password)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to export milestone badges"
      footer={
        <p className="text-center text-sm text-muted-foreground">
          No account?{' '}
          <Link href="/auth/register" className="font-medium text-foreground underline-offset-4 hover:underline">
            Sign up free
          </Link>
        </p>
      }
    >
      <OAuthButtons showDivider dividerLabel="or continue with email" />
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-sm text-destructive">{error}</p>}
        <AuthField
          label="Email"
          hideLabel
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <AuthField
          label="Password"
          hideLabel
          type="password"
          required
          minLength={8}
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" className={btnPrimary} disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthCard>
  )
}

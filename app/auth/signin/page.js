'use client'

import { useState } from 'react'
import Link from 'next/link'
import AuthCard from '@/components/AuthCard'
import AuthDivider from '@/components/auth/AuthDivider'
import AuthField from '@/components/auth/AuthField'
import OAuthButtons from '@/components/auth/OAuthButtons'
import { btnPrimary } from '@/components/auth/styles'

export default function SignInPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [sent, setSent] = useState(false)

  async function handleMagic(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to send magic link')
      }
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <AuthCard title="Check your email">
        <p className="text-sm text-muted-foreground">
          We sent a magic link to <strong className="text-foreground">{email}</strong>. Click it to
          sign in.
        </p>
      </AuthCard>
    )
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
      <OAuthButtons callbackUrl="/dashboard" />
      <AuthDivider />
      <form onSubmit={handleMagic} className="space-y-4">
        {error && <p className="text-sm text-destructive">{error}</p>}
        <AuthField
          label="Email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className={btnPrimary} disabled={loading}>
          {loading ? 'Sending…' : 'Send magic link'}
        </button>
      </form>
    </AuthCard>
  )
}

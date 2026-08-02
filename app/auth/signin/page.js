'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import AuthCard from '@/components/AuthCard'

const inputClass =
  'w-full px-3 py-2 border rounded-md bg-background text-foreground border-input focus:outline-none focus:ring-2 focus:ring-ring'
const btnClass =
  'w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 transition-colors'
const outlineClass =
  'flex-1 px-4 py-2 border rounded-md hover:bg-muted transition-colors text-sm font-medium'

export default function SignInPage() {
  const [mode, setMode] = useState('magic')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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

  async function handleCredentials(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const res = await signIn('credentials', {
      email,
      password,
      callbackUrl: '/dashboard',
      redirect: false,
    })
    setLoading(false)
    if (res?.error) setError('Invalid email or password.')
    else if (res?.url) window.location.href = res.url
  }

  if (sent) {
    return (
      <AuthCard title="Check your email">
        <p className="text-center text-muted-foreground text-sm">
          We sent a magic link to <strong>{email}</strong>. Click it to sign in.
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Sign in"
      footer={
        <p className="text-center text-sm text-muted-foreground">
          No account?{' '}
          <Link href="/auth/register" className="underline text-foreground">
            Sign up
          </Link>
        </p>
      }
    >
      <div className="flex gap-2">
        {process.env.NEXT_PUBLIC_GOOGLE_ENABLED !== 'false' && (
          <button
            type="button"
            className={outlineClass}
            onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
          >
            Google
          </button>
        )}
        {process.env.NEXT_PUBLIC_GITHUB_ENABLED === 'true' && (
          <button
            type="button"
            className={outlineClass}
            onClick={() => signIn('github', { callbackUrl: '/dashboard' })}
          >
            GitHub
          </button>
        )}
      </div>

      <div className="flex rounded-md border overflow-hidden text-sm">
        {['magic', 'credentials'].map((m) => (
          <button
            key={m}
            type="button"
            className={`flex-1 py-2 ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            onClick={() => setMode(m)}
          >
            {m === 'magic' ? 'Magic link' : 'Password'}
          </button>
        ))}
      </div>

      {mode === 'magic' ? (
        <form onSubmit={handleMagic} className="space-y-3">
          {error && <p className="text-sm text-destructive">{error}</p>}
          <input
            type="email"
            required
            placeholder="you@example.com"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className={btnClass} disabled={loading}>
            {loading ? 'Sending…' : 'Send magic link'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleCredentials} className="space-y-3">
          {error && <p className="text-sm text-destructive">{error}</p>}
          <input
            type="email"
            required
            placeholder="you@example.com"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            required
            placeholder="Password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" className={btnClass} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      )}
    </AuthCard>
  )
}

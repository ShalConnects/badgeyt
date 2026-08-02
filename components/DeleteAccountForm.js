'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function DeleteAccountForm({ scheduledAt }) {
  const router = useRouter()
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (scheduledAt) {
    const when = new Date(scheduledAt).toLocaleString()
    return (
      <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-bold tracking-tight">Deletion scheduled</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your subscription is set to end, and the account will be removed on{' '}
          <strong className="text-foreground">{when}</strong>. You keep access until then.
        </p>
      </div>
    )
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmation: value.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || data.message || 'Delete failed')

      if (data.mode === 'immediate') {
        await signOut({ callbackUrl: '/' })
        return
      }

      router.refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="rounded-lg border border-destructive/25 bg-destructive/5 p-5 sm:p-6">
      <h2 className="text-lg font-bold tracking-tight">Confirm deletion</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Type <span className="font-semibold text-foreground">DELETE</span> to confirm. Free accounts
        are removed immediately. Paid accounts keep access until the next billing date, then wipe.
      </p>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="DELETE"
        autoComplete="off"
        className="mt-4 w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      <button
        type="submit"
        disabled={busy || value.trim() !== 'DELETE'}
        className="btn-primary mt-5 bg-destructive hover:bg-destructive/90 disabled:opacity-50"
      >
        {busy ? 'Working…' : 'Delete my account'}
      </button>
    </form>
  )
}

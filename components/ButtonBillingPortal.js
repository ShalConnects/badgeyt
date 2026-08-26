'use client'

import { useState } from 'react'

/** Opens the provider-hosted billing portal (payment history, method, cancel). */
export default function ButtonBillingPortal({
  children = 'Manage billing',
  className = '',
}) {
  const [loading, setLoading] = useState(false)

  const openPortal = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/billing/portal', { method: 'POST' })
      const { url, error } = await res.json()
      if (!res.ok || !url) throw new Error(error || 'Portal failed')
      window.location.href = url
    } catch (error) {
      console.error('Billing portal error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={openPortal}
      disabled={loading}
      className={`inline-flex h-9 items-center rounded-md border border-border px-4 text-sm font-medium transition-colors hover:bg-secondary disabled:opacity-50 ${className}`}
    >
      {loading ? 'Opening…' : children}
    </button>
  )
}

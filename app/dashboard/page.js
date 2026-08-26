import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/libs/next-auth'
import { findUserById } from '@/libs/db/users'
import { billingSummary } from '@/libs/billing-summary'
import ButtonCheckout from '@/components/ButtonCheckout'
import ButtonBillingPortal from '@/components/ButtonBillingPortal'
import InfoDl from '@/components/InfoDl'
import { appConfig } from '@/config/app'

export default async function Dashboard() {
  const session = await getServerSession(authOptions)
  const dbUser = session?.user?.id ? await findUserById(session.user.id) : null
  const name = dbUser?.name || session?.user?.name
  const email = dbUser?.email || session?.user?.email
  const ytTitle = dbUser?.youtubeChannelTitle
  const ytId = dbUser?.youtubeChannelId
  const pendingDeletion = Boolean(dbUser?.pendingDeletion)
  const billing = billingSummary(dbUser)

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Welcome{name ? `, ${name}` : ''}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{email}</p>
      </header>

      {pendingDeletion && (
        <div className="rounded-md border border-border bg-secondary px-4 py-3 text-sm">
          Account deletion is scheduled
          {dbUser?.deletionScheduledAt
            ? ` for ${new Date(dbUser.deletionScheduledAt).toLocaleDateString()}`
            : ''}
          . You keep access until then.{' '}
          <Link href="/dashboard/delete-account" className="font-medium text-foreground underline-offset-2 hover:underline">
            Details
          </Link>
        </div>
      )}

      <Link
        href={appConfig.toolUrl}
        className="block rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary sm:p-6"
      >
        <h2 className="text-lg font-bold tracking-tight">Milestone badges</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Scan → stamp → export then push. Open the tool to badge your hits.
        </p>
        <span className="mt-4 inline-block text-sm font-semibold text-primary">Open tool →</span>
      </Link>

      <details className="group rounded-lg border border-border bg-card p-5 sm:p-6" open>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground [&::-webkit-details-marker]:hidden">
          <span>Account</span>
          <span aria-hidden className="text-muted-foreground transition-transform group-open:rotate-180">
            ▾
          </span>
        </summary>
        <InfoDl
          rows={[
            { label: 'YouTube', value: ytTitle || ytId || 'Not connected' },
            ...billing.rows,
          ]}
        />
        {!billing.hasAccess ? (
          <>
            <p className="mt-4 text-sm text-muted-foreground">
              Unlock unlimited PNGs, batch ZIP, and YouTube push.
            </p>
            <ButtonCheckout provider={appConfig.paymentProvider} className="btn-primary mt-5 w-full">
              Upgrade now
            </ButtonCheckout>
          </>
        ) : billing.canManage ? (
          <div className="mt-5">
            <ButtonBillingPortal />
          </div>
        ) : billing.supportHref ? (
          <div className="mt-5 space-y-3">
            <p className="text-sm text-muted-foreground">
              Pro was granted manually, so there is no payment history in-app. Contact support for billing changes.
            </p>
            <a
              href={billing.supportHref}
              className="inline-flex h-9 items-center rounded-md border border-border px-4 text-sm font-medium transition-colors hover:bg-secondary"
            >
              Contact support
            </a>
          </div>
        ) : null}
      </details>

      <section className="rounded-lg border border-destructive/25 bg-destructive/5 p-5 sm:p-6">
        <h2 className="text-lg font-bold tracking-tight">Danger zone</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Permanently remove your account and associated data.
        </p>
        <Link
          href="/dashboard/delete-account"
          className="mt-5 inline-flex h-9 items-center rounded-md border border-destructive/40 px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
        >
          Delete account
        </Link>
      </section>
    </div>
  )
}

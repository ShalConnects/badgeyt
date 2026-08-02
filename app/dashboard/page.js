import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/libs/next-auth'
import { connectDB } from '@/libs/mongo'
import User from '@/models/User'
import ButtonCheckout from '@/components/ButtonCheckout'
import { appConfig } from '@/config/app'

export default async function Dashboard() {
  const session = await getServerSession(authOptions)
  await connectDB()
  const dbUser = session?.user?.id
    ? await User.findById(session.user.id)
        .select(
          'hasAccess name email youtubeChannelTitle youtubeChannelId subscriptionStatus pendingDeletion deletionScheduledAt'
        )
        .lean()
    : null
  const hasAccess = Boolean(dbUser?.hasAccess)
  const name = dbUser?.name || session?.user?.name
  const email = dbUser?.email || session?.user?.email
  const ytTitle = dbUser?.youtubeChannelTitle
  const ytId = dbUser?.youtubeChannelId
  const pendingDeletion = Boolean(dbUser?.pendingDeletion)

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

      <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Account
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <dt className="text-muted-foreground">Plan</dt>
            <dd className={hasAccess ? 'font-medium' : 'font-medium text-primary'}>
              {hasAccess ? 'Pro / active' : 'Free'}
              {dbUser?.subscriptionStatus && dbUser.subscriptionStatus !== 'none'
                ? ` · ${dbUser.subscriptionStatus}`
                : ''}
            </dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <dt className="text-muted-foreground">YouTube</dt>
            <dd className="font-medium text-right">
              {ytTitle || ytId || 'Not connected'}
            </dd>
          </div>
        </dl>
      </section>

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

      {!hasAccess && (
        <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-bold tracking-tight">Upgrade</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Unlock unlimited PNGs, batch ZIP, and YouTube push.
          </p>
          <ButtonCheckout
            priceId={appConfig.stripePrices.pro}
            provider={appConfig.paymentProvider}
            className="btn-primary mt-5 w-full"
          >
            Upgrade now
          </ButtonCheckout>
        </section>
      )}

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

import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/libs/next-auth'
import { connectDB } from '@/libs/mongo'
import User from '@/models/User'
import DeleteAccountForm from '@/components/DeleteAccountForm'

export const metadata = {
  title: 'Delete account',
}

export default async function DeleteAccountPage() {
  const session = await getServerSession(authOptions)
  await connectDB()
  const dbUser = session?.user?.id
    ? await User.findById(session.user.id)
        .select('email pendingDeletion deletionScheduledAt hasAccess subscriptionStatus')
        .lean()
    : null
  const email = dbUser?.email || session?.user?.email

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <div>
        <Link
          href="/dashboard"
          className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          ← Dashboard
        </Link>
        <h1 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Delete account</h1>
        <p className="mt-2 text-muted-foreground">
          This removes{' '}
          {email ? <strong className="text-foreground">{email}</strong> : 'your account'} from YT
          Badges. Live YouTube thumbnails are not reverted.
        </p>
      </div>

      <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          What we remove
        </h2>
        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
          {[
            'Profile, email, and sign-in credentials',
            'Saved milestone projects',
            'YouTube OAuth tokens (disconnects push)',
            'Local billing flags on our side',
          ].map((line) => (
            <li key={line} className="flex gap-2">
              <span className="text-primary" aria-hidden>
                —
              </span>
              {line}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          We do <strong className="font-medium text-foreground">not</strong> delete thumbnails already
          live on YouTube — change those in Studio if needed.
        </p>
      </section>

      <DeleteAccountForm
        scheduledAt={
          dbUser?.pendingDeletion && dbUser?.deletionScheduledAt
            ? dbUser.deletionScheduledAt.toISOString?.() || String(dbUser.deletionScheduledAt)
            : null
        }
      />
    </div>
  )
}

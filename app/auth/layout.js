import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/libs/next-auth'
import { appConfig } from '@/config/app'

export default async function AuthLayout({ children }) {
  const session = await getServerSession(authOptions)
  if (session) redirect(appConfig.dashboardUrl)
  return children
}

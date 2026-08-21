import GoogleProvider from 'next-auth/providers/google'
import GitHubProvider from 'next-auth/providers/github'
import CredentialsProvider from 'next-auth/providers/credentials'
import { findUserByEmail, upsertUserByEmail } from '@/libs/db/users'
import { logAuth, logError, formatDbError } from './logger'
import { verifyPassword } from './password'
import { consumeMagicToken } from './magic-link'
import { saveYouTubeAuth, YOUTUBE_AUTH_SCOPES } from './youtube-auth'

const LOG = '[next-auth]'
const debugAuth = (step, context = {}) => {
  logAuth(step, context)
  if (process.env.NODE_ENV === 'development') console.log(LOG, step, context)
}

function supabaseEnvSnapshot() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || ''
  let urlHost = null
  try {
    urlHost = url ? new URL(url).host : null
  } catch {
    urlHost = 'invalid-url'
  }
  return {
    hasSupabaseUrl: Boolean(url),
    hasServiceRoleKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    supabaseHost: urlHost,
  }
}

function oauthAccountSnapshot(account) {
  if (!account) return null
  const scope = account.scope || ''
  return {
    provider: account.provider,
    type: account.type,
    hasAccessToken: Boolean(account.access_token),
    hasRefreshToken: Boolean(account.refresh_token),
    scopeList: scope ? scope.split(/\s+/).filter(Boolean) : [],
    hasYoutubeUpload: scope.includes('youtube.upload'),
    hasYoutubeReadonly: scope.includes('youtube.readonly'),
  }
}

function oauthProviders() {
  const list = []
  const hasGoogle = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
  debugAuth('oauthProviders', {
    google: hasGoogle,
    github: Boolean(process.env.GITHUB_ID && process.env.GITHUB_SECRET),
  })
  if (hasGoogle) {
    list.push(
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        authorization: {
          params: {
            scope: `openid email profile ${YOUTUBE_AUTH_SCOPES}`,
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      })
    )
  }
  if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
    list.push(
      GitHubProvider({
        clientId: process.env.GITHUB_ID,
        clientSecret: process.env.GITHUB_SECRET,
      })
    )
  }
  return list
}

export const authOptions = {
  providers: [
    ...oauthProviders(),
    CredentialsProvider({
      id: 'credentials',
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) return null
          const user = await findUserByEmail(credentials.email, { withSecrets: true })
          if (!user?.password) return null
          if (!(await verifyPassword(credentials.password, user.password))) return null
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            hasAccess: user.hasAccess,
          }
        } catch (error) {
          logError('Credentials authentication error', error)
          return null
        }
      },
    }),
    CredentialsProvider({
      id: 'magic-link',
      name: 'Magic Link',
      credentials: { token: { label: 'Token', type: 'text' } },
      async authorize(credentials) {
        try {
          const user = await consumeMagicToken(credentials?.token)
          if (!user) return null
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            hasAccess: user.hasAccess,
          }
        } catch (error) {
          logError('Magic link authentication error', error)
          return null
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      const email = user?.email?.toLowerCase() || null
      debugAuth('signIn:start', {
        email,
        userId: user?.id || null,
        ...supabaseEnvSnapshot(),
        account: oauthAccountSnapshot(account),
      })
      if (!user?.email) {
        debugAuth('signIn:deny', {
          reason: 'missing-email',
          nextAuthError: 'AccessDenied',
          account: oauthAccountSnapshot(account),
        })
        return false
      }
      try {
        debugAuth('signIn:upsert-attempt', { email })
        const dbUser = await upsertUserByEmail(user.email, {
          setOnInsert: {
            name: user.name || user.email.split('@')[0],
            email: user.email.toLowerCase(),
            image: user.image,
          },
        })
        debugAuth('signIn:user-upserted', {
          email,
          userId: dbUser?.id || null,
        })
      } catch (error) {
        const dbError = formatDbError(error)
        const isConfigError = /SUPABASE|fetch failed|ECONNREFUSED/i.test(error.message || '')
        logError('Sign in upsert error', error, {
          email,
          dbError,
          isConfigError,
          ...supabaseEnvSnapshot(),
        })
        debugAuth('signIn:deny', {
          reason: isConfigError ? 'supabase-config' : 'user-upsert-failed',
          nextAuthError: isConfigError ? 'Configuration' : 'AccessDenied',
          email,
          dbError,
        })
        if (isConfigError) {
          return `/auth/error?error=Configuration`
        }
        return false
      }
      if (account?.provider === 'google') {
        try {
          debugAuth('signIn:youtube-save-attempt', { email })
          await saveYouTubeAuth(user.email, account)
          debugAuth('signIn:youtube-saved', { email })
        } catch (error) {
          logError('YouTube auth save error', error, {
            email,
            dbError: formatDbError(error),
            account: oauthAccountSnapshot(account),
          })
        }
      }
      debugAuth('signIn:allow', { email })
      return true
    },
    async jwt({ token, user, account, trigger }) {
      debugAuth('jwt:start', {
        trigger: trigger || null,
        hasUser: Boolean(user),
        provider: account?.provider || null,
      })
      const email = (user?.email || token.email)?.toLowerCase()
      if (!email) return token
      token.email = email
      try {
        const dbUser = await findUserByEmail(email)
        if (dbUser) {
          token.id = dbUser.id
          token.hasAccess = Boolean(dbUser.hasAccess)
          token.youtubeConnected = Boolean(dbUser.youtubeChannelId)
          token.youtubeChannelId = dbUser.youtubeChannelId || null
          token.youtubeChannelTitle = dbUser.youtubeChannelTitle || null
        }
        debugAuth('jwt:hydrated', {
          id: token.id || null,
          youtubeConnected: token.youtubeConnected,
        })
      } catch (error) {
        logError('JWT user lookup error', error)
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id || token.sub
        session.user.hasAccess = Boolean(token.hasAccess)
        session.user.youtubeConnected = Boolean(token.youtubeConnected)
        session.user.youtubeChannelId = token.youtubeChannelId || null
        session.user.youtubeChannelTitle = token.youtubeChannelTitle || null
      }
      return session
    },
  },
  debug: process.env.NODE_ENV === 'development',
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
    verifyRequest: '/auth/verify',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
}

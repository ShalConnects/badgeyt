import GoogleProvider from 'next-auth/providers/google'
import GitHubProvider from 'next-auth/providers/github'
import CredentialsProvider from 'next-auth/providers/credentials'
import { connectDB } from './mongo'
import User from '@/models/User'
import { logError } from './logger'
import { verifyPassword } from './password'
import { consumeMagicToken } from './magic-link'
import { saveYouTubeAuth, YOUTUBE_AUTH_SCOPES } from './youtube-auth'

const LOG = '[next-auth]'
const debugAuth = (...args) => {
  if (process.env.NODE_ENV === 'development') console.log(LOG, ...args)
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
          await connectDB()
          const user = await User.findOne({ email: credentials.email.toLowerCase().trim() }).select(
            '+password'
          )
          if (!user?.password) return null
          if (!(await verifyPassword(credentials.password, user.password))) return null
          return {
            id: user._id.toString(),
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
            id: user._id.toString(),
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
    async signIn({ user, account, profile }) {
      debugAuth('signIn:start', {
        provider: account?.provider || null,
        type: account?.type || null,
        hasAccessToken: Boolean(account?.access_token),
        hasRefreshToken: Boolean(account?.refresh_token),
      })
      if (!user?.email) {
        debugAuth('signIn:deny-no-email')
        return false
      }
      try {
        await connectDB()
        await User.findOneAndUpdate(
          { email: user.email.toLowerCase() },
          {
            $setOnInsert: {
              name: user.name || user.email.split('@')[0],
              email: user.email.toLowerCase(),
              image: user.image,
            },
          },
          { upsert: true }
        )
        debugAuth('signIn:user-upserted')
      } catch (error) {
        logError('Sign in upsert error', error)
        // Surface DB/config failures distinctly from Google AccessDenied
        if (/ECONNREFUSED|MongoServerSelectionError|MongooseServerSelectionError/i.test(error.message || '')) {
          return `/auth/error?error=Configuration`
        }
        return false
      }
      if (account?.provider === 'google') {
        try {
          await saveYouTubeAuth(user.email, account)
          debugAuth('signIn:youtube-saved')
        } catch (error) {
          logError('YouTube auth save error', error)
        }
      }
      debugAuth('signIn:allow')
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
        await connectDB()
        const dbUser = await User.findOne({ email }).select(
          'hasAccess youtubeChannelId youtubeChannelTitle'
        )
        if (dbUser) {
          token.id = dbUser._id.toString()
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
}

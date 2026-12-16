import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { loginSchema } from '@/lib/validations/auth.schema'
import { prisma } from '@/lib/db/prisma'
import { compare } from 'bcryptjs'
import { isRegistrationOwner, registrationSession } from '@/modules/auth/services/registration-session'

declare module 'next-auth' {
  interface Session {
    registrationId?: string
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  callbacks: {
    async jwt({ token, user }) {
      if (user && 'sessionVersion' in user) token.version = user.sessionVersion
      if (typeof token.registrationExpiresAt === 'number' && token.registrationExpiresAt <= Date.now()) {
        delete token.registrationId
        delete token.registrationExpiresAt
      }
      if (!token.sub || (user && !isRegistrationOwner(token.sub))) return null
      const current = await prisma.user.findUnique({
        where: { id: token.sub }, select: { sessionVersion: true },
      })
      if (!current || current.sessionVersion !== (token.version ?? 0)) return null
      if (user) {
        const registration = registrationSession.getStore()
        if (registration) {
          token.registrationId = registration.id
          token.registrationExpiresAt = registration.expiresAt
          registration.attached = true
        }
      }
      return token
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub
      if (typeof token.registrationId === 'string') session.registrationId = token.registrationId
      return session
    },
  },
  logger: { error() { console.error("Falha na autenticação") } },
  providers: [
    Credentials({
      credentials: {
        email: {
          label: 'E-mail',
          type: 'email',
          placeholder: 'seu@email.com',
        },
        password: {
          label: 'Senha',
          type: 'password',
        },
      },
      async authorize(credentials) {
        const result = loginSchema.safeParse(credentials)

        if (!result.success) {
          return null
        }

        const { email, password } = result.data

        const user = await prisma.user.findUnique({
          where: {
            email,
          },
        })

        if (!user || !user.passwordHash || !isRegistrationOwner(user.id)) {
          return null
        }

        const passwordIsValid = await compare(
          password,
          user.passwordHash,
        )

        if (!passwordIsValid) {
          return null
        }

        return {
          id: user.id,
          sessionVersion: user.sessionVersion,
          name: user.name,
          email: user.email,
        }

      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
})

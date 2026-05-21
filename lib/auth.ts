import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials"
import { API_URL } from "./config"

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    // Credentials for admin/finance team (dashboard login)
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const res = await fetch(
          `${API_URL}/api/v1/auth/login`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          }
        )

        if (!res.ok) return null

        const user = await res.json()
        return {
          id: user.user_id,
          email: user.email,
          name: user.name,
          accessToken: user.token,
        }
      },
    }),
    // Google OAuth for suppliers (upload page + extension)
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id
        token.accessToken = (user as any).accessToken
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId as string
      }
      ;(session as any).accessToken = token.accessToken
      return session
    },
  },
  pages: {
    signIn: "/",
  },
})

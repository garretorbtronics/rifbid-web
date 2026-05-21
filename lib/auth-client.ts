"use client"

import { signIn, signOut } from "next-auth/react"

export const authClient = {
  signIn: {
    social: async ({ provider, callbackURL }: { provider: string; callbackURL?: string }) => {
      await signIn(provider, { callbackUrl: callbackURL || "/" })
    },
  },
  signOut: async () => {
    await signOut()
  },
  getSession: async () => {
    const res = await fetch("/api/auth/session")
    if (!res.ok) return null
    return res.json()
  },
}

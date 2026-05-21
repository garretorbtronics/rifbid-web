"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { setAccessToken } from "@/lib/api"

/**
 * Syncs the backend JWT from the NextAuth session into the API client.
 * Place this inside your SessionProvider.
 */
export function AuthSync() {
  const { data: session } = useSession()

  useEffect(() => {
    const token = (session as any)?.accessToken ?? null
    setAccessToken(token)
  }, [session])

  return null
}

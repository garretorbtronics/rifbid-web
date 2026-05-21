"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { authClient } from "@/lib/auth-client"
import Image from "next/image"
import { Button } from "@/components/ui/button"

function DesktopAuthContent() {
  const searchParams = useSearchParams()
  const desktopCallback = searchParams.get("desktop_callback") || ""
  const { data: session, status } = useSession()
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (status === "authenticated" && session?.user && desktopCallback && !sent) {
      sendTokenToDesktop()
    }
  }, [status, session, desktopCallback, sent])

  async function sendTokenToDesktop() {
    if (!desktopCallback) {
      setError("Missing callback URL")
      return
    }

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const userEmail = session?.user?.email || ""

      // Get a token from the backend
      const res = await fetch(`${apiUrl}/api/v1/auth/google/desktop/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          google_id: (session?.user as any)?.id || userEmail,
          email: userEmail,
          callback: desktopCallback,
        }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        setError(errData.detail || `Backend error (${res.status})`)
        return
      }

      const data = await res.json()

      // Redirect to desktop callback with token
      const params = new URLSearchParams({
        token: data.token,
        email: data.email || userEmail,
        user_id: data.user_id || "",
      })

      window.location.href = `${desktopCallback}?${params.toString()}`
      setSent(true)
    } catch (e: any) {
      setError(`Connection error: ${e.message}`)
    }
  }

  async function handleSignIn() {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: `/auth/desktop?desktop_callback=${encodeURIComponent(desktopCallback)}`,
    })
  }

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Connecting...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-6">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex flex-col items-center gap-3 text-center">
            <Image src="/logo-with-text.svg" alt="Rifbid" width={80} height={26} />
            <h1 className="text-lg font-semibold">Connect Desktop Agent</h1>
            <p className="text-sm text-muted-foreground">
              Sign in to link your Rifbid account to the desktop verification agent.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-100 px-3 py-2">
              <p className="text-sm text-red-600">{error}</p>
              {status === "authenticated" && (
                <button
                  onClick={() => { setError(""); setSent(false); sendTokenToDesktop(); }}
                  className="mt-2 text-xs text-red-700 underline"
                >
                  Try again
                </button>
              )}
            </div>
          )}

          {status === "authenticated" && !error ? (
            <div className="flex flex-col items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="text-sm text-muted-foreground">Connecting to desktop app...</p>
            </div>
          ) : status !== "authenticated" ? (
            <Button onClick={handleSignIn} size="lg" className="w-full gap-2">
              <svg className="size-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
        <span>Powered by</span>
        <Image src="/logo-with-text.svg" alt="Rifbid" width={52} height={16} />
      </div>
    </div>
  )
}

export default function DesktopAuthPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    }>
      <DesktopAuthContent />
    </Suspense>
  )
}

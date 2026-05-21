"use client"

import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  CheckmarkCircle01Icon,
  Cancel01Icon,
  File01Icon,
  AlertCircleIcon,
} from "@hugeicons/core-free-icons"
import { authClient } from "@/lib/auth-client"
import { useSession } from "next-auth/react"
import { useValidateToken, useUploadInvoice } from "@/hooks/use-api"
import { cn } from "@/lib/utils"

type PageState = "loading" | "invalid" | "auth_required" | "upload" | "success"

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function VendorUploadPage() {
  const params = useParams()
  const token = params.token as string

  const [pageState, setPageState] = useState<PageState>("loading")
  const [file, setFile] = useState<File | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data: sessionData, error: validateError } = useValidateToken(token)
  const uploadMutation = useUploadInvoice()
  const { data: session, status: authStatus } = useSession()

  useEffect(() => {
    if (validateError) {
      setPageState("invalid")
      setErrorMessage("This link is invalid or has expired.")
    } else if (sessionData) {
      const sessionStatus = sessionData.invoice_details?.status
      if (sessionStatus === "uploaded" || sessionStatus === "agent_working" || sessionStatus === "completed") {
        setPageState("success")
      } else if (authStatus === "authenticated") {
        setPageState("upload")
      } else {
        setPageState("auth_required")
      }
    }
  }, [sessionData, validateError, authStatus])

  function validateAndSetFile(selected: File) {
    if (selected.type !== "application/pdf") {
      setErrorMessage("Only PDF files are accepted.")
      setFile(null)
      return
    }
    setErrorMessage("")
    setFile(selected)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    if (selected) validateAndSetFile(selected)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) validateAndSetFile(dropped)
  }

  async function handleSignIn() {
    await authClient.signIn.social({ provider: "google", callbackURL: `/upload/${token}` })
  }

  function handleUpload() {
    if (!file || !sessionData) return
    uploadMutation.mutate(
      { sessionId: sessionData.session_id, file },
      {
        onSuccess: () => setPageState("success"),
        onError: (error: Error) => {
          setErrorMessage(error.message || "Upload failed. Please try again.")
        },
      }
    )
  }

  if (pageState === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Validating link…</p>
        </div>
      </div>
    )
  }

  if (pageState === "invalid") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
        <div className="w-full max-w-sm text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100">
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-7 text-rose-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Link invalid or expired</h2>
            <p className="mt-1 text-sm text-muted-foreground">{errorMessage}</p>
          </div>
          <p className="text-xs text-muted-foreground">
            Contact the person who sent you this link to request a new one.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-6">
     
      <div className="w-full max-w-md">
        {/* Auth required */}
        {pageState === "auth_required" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
            <div className="mb-6 space-y-1 text-center">
              <h1 className="text-xl font-semibold">Sign in to continue</h1>
              <p className="text-sm text-muted-foreground">
                Verify your identity before uploading your invoice.
              </p>
            </div>
            <Button onClick={handleSignIn} size="lg" className="w-full gap-2">
              <svg className="size-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </Button>
            {errorMessage && (
              <p className="mt-3 text-center text-xs text-destructive">{errorMessage}</p>
            )}
          </div>
        )}

        {/* Upload */}
        {pageState === "upload" && (
          <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="border-b border-zinc-100 px-8 py-6">
              <h1 className="text-xl font-semibold">Upload your invoice</h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                PDF only · Our AI will verify it automatically
              </p>
            </div>

            <div className="space-y-4 p-8">
              {/* Drop zone or file preview */}
              {!file ? (
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
                    isDragging
                      ? "border-primary bg-primary/5"
                      : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
                  )}
                >
                  <div className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-xl transition-colors",
                    isDragging ? "bg-primary/10" : "bg-zinc-100"
                  )}>
                    <svg
                      className={cn("size-6 transition-colors", isDragging ? "text-primary" : "text-zinc-400")}
                      fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-700">
                      {isDragging ? "Drop to upload" : "Drop your PDF here"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">or click to browse files</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-100">
                    <HugeiconsIcon icon={File01Icon} strokeWidth={2} className="size-5 text-rose-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="rounded-md p-1 text-muted-foreground hover:bg-zinc-200 hover:text-foreground"
                    aria-label="Remove file"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-4" />
                  </button>
                </div>
              )}

              {errorMessage && (
                <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  <HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-4 shrink-0" />
                  {errorMessage}
                </div>
              )}

              <Button
                onClick={handleUpload}
                disabled={!file || uploadMutation.isPending}
                size="lg"
                className="w-full"
              >
                {uploadMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    Uploading…
                  </span>
                ) : (
                  "Upload invoice"
                )}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Secure upload · Encrypted in transit · Verified by AI
              </p>
            </div>
          </div>
        )}

        {/* Success */}
        {pageState === "success" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
            <div className="flex flex-col items-center gap-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                <HugeiconsIcon icon={CheckmarkCircle01Icon} strokeWidth={2} className="size-9 text-emerald-600" />
              </div>
              <div className="space-y-1">
                <h1 className="text-xl font-semibold">Invoice received</h1>
                <p className="text-sm text-muted-foreground">
                  Our AI agent is now verifying your invoice. You&apos;ll be notified once the review is complete.
                </p>
              </div>
              <div className="w-full rounded-lg bg-zinc-50 border border-zinc-100 px-4 py-3">
                <p className="text-xs text-muted-foreground">
                  Verification typically takes 1–3 minutes. The agent will cross-reference your invoice against the accounting system automatically.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Powered by footer */}
      <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
        <span>Powered by</span>
        <Image src="/logo-with-text.svg" alt="Rifbid" width={52} height={16} />
        <span>· agentic AI verification</span>
      </div>
    </div>
  )
}

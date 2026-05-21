/**
 * TanStack Query hooks for all API calls.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useSession } from "next-auth/react"
import * as api from "@/lib/api"

// Token validation (public)
export function useValidateToken(token: string) {
  return useQuery({
    queryKey: ["validate-token", token],
    queryFn: () => api.validateToken(token),
    enabled: !!token,
    retry: false,
  })
}

// Sessions
export function useSessions() {
  const { data: session, status } = useSession()
  const hasToken = !!(session as any)?.accessToken
  return useQuery({
    queryKey: ["sessions"],
    queryFn: api.listSessions,
    refetchInterval: 10000,
    enabled: status === "authenticated" && hasToken,
  })
}

export function useSessionStatus(sessionId: string) {
  return useQuery({
    queryKey: ["session-status", sessionId],
    queryFn: () => api.getSessionStatus(sessionId),
    enabled: !!sessionId,
  })
}

export function useSessionResult(sessionId: string) {
  const { data: session, status } = useSession()
  const hasToken = !!(session as any)?.accessToken
  return useQuery({
    queryKey: ["session-result", sessionId],
    queryFn: () => api.getSessionResult(sessionId),
    enabled: !!sessionId && status === "authenticated" && hasToken,
  })
}

// Mutations
export function useCreateRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.createRequest,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sessions"] }),
  })
}

export function useApproveSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.approveSession,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sessions"] }),
  })
}

export function useRejectSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ sessionId, notes }: { sessionId: string; notes?: string }) =>
      api.rejectSession(sessionId, notes),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sessions"] }),
  })
}

export function useRetryVerification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.retryVerification,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sessions"] }),
  })
}

export function useUploadInvoice() {
  return useMutation({
    mutationFn: ({ sessionId, file }: { sessionId: string; file: File }) =>
      api.uploadInvoice(sessionId, file),
  })
}

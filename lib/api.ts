/**
 * API client — all fetch calls go through here.
 * No hardcoded URLs. Uses config.ts for base URL.
 */

import { API_URL } from "./config"

let _accessToken: string | null = null

/** Set the backend JWT token for API calls */
export function setAccessToken(token: string | null) {
  _accessToken = token
}

/** Get the current access token */
export function getAccessToken() {
  return _accessToken
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_URL}${path}`

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options?.headers as Record<string, string>),
  }

  if (_accessToken) {
    headers["Authorization"] = `Bearer ${_accessToken}`
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.detail || `API error: ${response.status}`)
  }

  return response.json()
}

// Auth
export function register(body: { name: string; email: string; password: string }) {
  return apiFetch<{ user_id: string; email: string; name: string; org_id: string; token: string }>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(body),
  })
}

export function login(body: { email: string; password: string }) {
  return apiFetch<{ user_id: string; email: string; name: string }>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
  })
}

// Sessions
export function listSessions() {
  return apiFetch<any[]>("/api/v1/sessions")
}

export function getSessionStatus(sessionId: string) {
  return apiFetch<any>(`/api/v1/sessions/${sessionId}/status`)
}

export function getSessionResult(sessionId: string) {
  return apiFetch<any>(`/api/v1/sessions/${sessionId}/result`)
}

// Requests
export function createRequest(body: { vendor_email: string }) {
  return apiFetch<any>("/api/v1/requests", { method: "POST", body: JSON.stringify(body) })
}

// Actions
export function approveSession(sessionId: string) {
  return apiFetch<any>(`/api/v1/sessions/${sessionId}/approve`, { method: "POST" })
}

export function rejectSession(sessionId: string, notes?: string) {
  return apiFetch<any>(`/api/v1/sessions/${sessionId}/reject`, {
    method: "POST",
    body: JSON.stringify({ notes }),
  })
}

export function retryVerification(sessionId: string) {
  return apiFetch<any>(`/api/v1/sessions/${sessionId}/retry-verification`, { method: "POST" })
}

// Token validation (public — no auth required)
export function validateToken(token: string) {
  return apiFetch<{ session_id: string; vendor_email: string; invoice_details: any; is_valid: boolean }>(
    `/api/v1/sessions/${token}/validate`
  )
}

// Upload (multipart — no JSON header)
export async function uploadInvoice(sessionId: string, file: File) {
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch(`${API_URL}/api/v1/upload/${sessionId}`, {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.detail || `Upload failed: ${response.status}`)
  }

  return response.json()
}

"use client"

import { InvoiceDetailView, type InvoiceDetail, type FieldComparison, type MatchStatus, type FieldSeverity } from "@/components/invoice-detail-view"
import { toast } from "sonner"
import { useApproveSession, useRejectSession } from "@/hooks/use-api"

interface InvoiceDetailWrapperProps {
  invoice: Record<string, any>
  sessionId: string
}

function mapDecisionToStatus(decision: string): InvoiceDetail["status"] {
  switch (decision) {
    case "approve": return "auto-approved"
    case "reject": return "auto-rejected"
    default: return "needs-review"
  }
}

function mapMatchStatus(status: string): MatchStatus {
  if (status === "exact_match") return "exact"
  if (status === "fuzzy_match") return "fuzzy"
  return "mismatch"
}

function mapSeverity(severity: string): FieldSeverity {
  if (severity === "critical") return "critical"
  if (severity === "warning") return "warning"
  return "info"
}

function transformApiResult(raw: Record<string, any>, sessionId: string): InvoiceDetail {
  const comparisons: FieldComparison[] = (raw.field_comparisons || []).map((fc: any) => ({
    field: fc.field || "unknown",
    fieldKey: fc.field || "unknown",
    invoiceValue: String(fc.invoice_value || ""),
    erpValue: String(fc.erp_value || ""),
    matchStatus: mapMatchStatus(fc.match_status || ""),
    score: fc.similarity_score || 0,
    notes: fc.notes || "",
    severity: mapSeverity(fc.severity || "info"),
  }))

  // Extract raw data from discrepancies (stored as {issues: [...], raw_data: {invoice_data, erp_data}})
  const rawData = raw.discrepancies?.raw_data || {}

  return {
    reportId: raw.result_id || sessionId,
    sessionId,
    vendorName: "Vendor",
    processedDate: raw.completed_at || new Date().toISOString(),
    status: mapDecisionToStatus(raw.decision || "review"),
    confidence: (raw.confidence_score || 0) / 100,
    recommendation: raw.decision || "review",
    reasoning: raw.reasoning || "No reasoning provided",
    fieldComparisons: comparisons,
    rawData: {
      invoice: rawData.invoice_data || {},
      erp: rawData.erp_data || {},
    },
    evidence: {
      agentRecordingUrl: raw.agent_recording_url || undefined,
      erpPdfUrl: raw.erp_pdf_url || undefined,
    },
  }
}

export function InvoiceDetailWrapper({ invoice, sessionId }: InvoiceDetailWrapperProps) {
  const detail = transformApiResult(invoice, sessionId)
  const approveMutation = useApproveSession()
  const rejectMutation = useRejectSession()

  const handleApprove = async () => {
    try {
      await approveMutation.mutateAsync(sessionId)
      toast.success("Invoice approved")
    } catch (err: any) {
      toast.error(err.message || "Failed to approve")
    }
  }

  const handleReject = async (notes: string) => {
    try {
      await rejectMutation.mutateAsync({ sessionId, notes })
      toast.success("Invoice rejected")
    } catch (err: any) {
      toast.error(err.message || "Failed to reject")
    }
  }

  return (
    <InvoiceDetailView
      invoice={detail}
      onApprove={handleApprove}
      onReject={handleReject}
    />
  )
}

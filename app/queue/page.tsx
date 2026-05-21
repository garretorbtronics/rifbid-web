"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ReviewQueueTable, type Invoice, type InvoiceStatus } from "@/components/review-queue-table"
import { useSessions } from "@/hooks/use-api"

function mapStatus(status: string, decision?: string | null): InvoiceStatus {
  if (decision === "approve") return "auto-approved"
  if (decision === "reject") return "auto-rejected"
  if (decision === "review") return "needs-review"
  switch (status) {
    case "completed": return "auto-approved"
    case "approved": return "auto-approved"
    case "rejected": return "auto-rejected"
    case "error": return "error"
    case "agent_working": return "agent_working"
    case "uploaded": return "uploaded"
    case "pending":
    case "email_failed":
    case "authenticated":
      return "pending"
    default: return "needs-review"
  }
}

export default function QueuePage() {
  const { data: sessions, isLoading } = useSessions()

  const invoices: Invoice[] = (sessions || []).map((s: any, i: number) => ({
    id: String(i + 1),
    reportId: `RPT-${s.session_id.slice(0, 8)}`,
    vendorName: s.vendor_email,
    accountNumber: s.session_id.slice(0, 12),
    invoiceNumber: s.invoice_number || "Pending",
    totalAmount: s.invoice_amount ? parseFloat(String(s.invoice_amount).replace(/[^0-9.]/g, "")) || 0 : 0,
    confidence: s.confidence_score ? s.confidence_score / 100 : 0,
    status: mapStatus(s.status, s.decision),
    issueCount: 0,
    processedDate: s.updated_at || s.created_at || new Date().toISOString(),
    sessionId: s.session_id,
  }))

  return (
    <TooltipProvider>
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col gap-4 p-6">
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading sessions...</p>
            ) : (
              <ReviewQueueTable data={invoices} />
            )}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}

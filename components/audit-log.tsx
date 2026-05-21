"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  CheckmarkCircle01Icon,
  Cancel01Icon,
  AlertCircleIcon,
  Loading01Icon,
  File01Icon,
  Download01Icon,
} from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"

type AuditEventType =
  | "uploaded"
  | "auto-approved"
  | "auto-rejected"
  | "needs-review"
  | "human-approved"
  | "human-rejected"
  | "retry"

type AuditEvent = {
  id: string
  timestamp: string
  eventType: AuditEventType
  vendorName: string
  invoiceRef: string
  actor: string
  confidence?: number
  notes?: string
}

const eventConfig: Record<AuditEventType, { label: string; className: string; icon: any }> = {
  uploaded: {
    label: "Uploaded",
    className: "bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-100",
    icon: File01Icon,
  },
  "auto-approved": {
    label: "Auto-approved",
    className: "bg-green-100 text-green-800 border-green-200 hover:bg-green-100",
    icon: CheckmarkCircle01Icon,
  },
  "auto-rejected": {
    label: "Auto-rejected",
    className: "bg-red-100 text-red-800 border-red-200 hover:bg-red-100",
    icon: Cancel01Icon,
  },
  "needs-review": {
    label: "Flagged",
    className: "bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-100",
    icon: AlertCircleIcon,
  },
  "human-approved": {
    label: "Approved",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100",
    icon: CheckmarkCircle01Icon,
  },
  "human-rejected": {
    label: "Rejected",
    className: "bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-100",
    icon: Cancel01Icon,
  },
  retry: {
    label: "Retried",
    className: "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100",
    icon: Loading01Icon,
  },
}

const auditEvents: AuditEvent[] = [
  { id: "1",  timestamp: "2026-05-07T14:32:00Z", eventType: "human-approved",  vendorName: "Apex Logistics",      invoiceRef: "INV-2026-0891", actor: "Sarah Chen",               confidence: 0.82, notes: "Verified with vendor directly — amount matches PO" },
  { id: "2",  timestamp: "2026-05-07T14:15:00Z", eventType: "auto-approved",   vendorName: "BlueCrest Supplies",  invoiceRef: "INV-2026-0890", actor: "System",                    confidence: 0.97 },
  { id: "3",  timestamp: "2026-05-07T13:58:00Z", eventType: "needs-review",    vendorName: "Cascade Partners",   invoiceRef: "INV-2026-0889", actor: "System",                    confidence: 0.85, notes: "Account number mismatch on PO field" },
  { id: "4",  timestamp: "2026-05-07T13:45:00Z", eventType: "auto-approved",   vendorName: "Delta Freight Co.",  invoiceRef: "INV-2026-0888", actor: "System",                    confidence: 0.94 },
  { id: "5",  timestamp: "2026-05-07T12:30:00Z", eventType: "human-rejected",  vendorName: "Elm Street Vendors", invoiceRef: "INV-2026-0887", actor: "Marcus Williams",           confidence: 0.74, notes: "Duplicate — already processed INV-2026-0831" },
  { id: "6",  timestamp: "2026-05-07T12:15:00Z", eventType: "auto-rejected",   vendorName: "Frost & Co.",        invoiceRef: "INV-2026-0886", actor: "System",                    confidence: 0.61 },
  { id: "7",  timestamp: "2026-05-07T11:47:00Z", eventType: "uploaded",        vendorName: "Granite Supply Ltd.",invoiceRef: "INV-2026-0885", actor: "vendor@granite-supply.com" },
  { id: "8",  timestamp: "2026-05-07T11:45:00Z", eventType: "needs-review",    vendorName: "Harbor Tech",        invoiceRef: "INV-2026-0884", actor: "System",                    confidence: 0.78, notes: "Line item description mismatch" },
  { id: "9",  timestamp: "2026-05-07T10:20:00Z", eventType: "auto-approved",   vendorName: "Ironstone Ltd.",     invoiceRef: "INV-2026-0883", actor: "System",                    confidence: 0.96 },
  { id: "10", timestamp: "2026-05-07T09:55:00Z", eventType: "uploaded",        vendorName: "Juniper Systems",    invoiceRef: "INV-2026-0882", actor: "vendor@junipersys.com" },
  { id: "11", timestamp: "2026-05-06T17:30:00Z", eventType: "auto-approved",   vendorName: "Keystone Partners",  invoiceRef: "INV-2026-0881", actor: "System",                    confidence: 0.91 },
  { id: "12", timestamp: "2026-05-06T16:45:00Z", eventType: "human-approved",  vendorName: "Lakewood Industries",invoiceRef: "INV-2026-0880", actor: "Sarah Chen",               confidence: 0.79, notes: "PO confirmed via phone with vendor" },
  { id: "13", timestamp: "2026-05-06T15:58:00Z", eventType: "retry",           vendorName: "Marble Tech",        invoiceRef: "INV-2026-0879", actor: "Marcus Williams" },
  { id: "14", timestamp: "2026-05-06T15:45:00Z", eventType: "auto-rejected",   vendorName: "Marble Tech",        invoiceRef: "INV-2026-0879", actor: "System",                    confidence: 0.58, notes: "Vendor not found in ERP system" },
  { id: "15", timestamp: "2026-05-06T14:30:00Z", eventType: "uploaded",        vendorName: "Marble Tech",        invoiceRef: "INV-2026-0879", actor: "vendor@marbletech.io" },
  { id: "16", timestamp: "2026-05-06T13:20:00Z", eventType: "auto-approved",   vendorName: "Newport Corp.",      invoiceRef: "INV-2026-0878", actor: "System",                    confidence: 0.93 },
  { id: "17", timestamp: "2026-05-06T12:05:00Z", eventType: "needs-review",    vendorName: "Oakdale Services",   invoiceRef: "INV-2026-0877", actor: "System",                    confidence: 0.81, notes: "Tax ID mismatch with ERP record" },
  { id: "18", timestamp: "2026-05-06T11:30:00Z", eventType: "human-rejected",  vendorName: "Oakdale Services",   invoiceRef: "INV-2026-0877", actor: "John Davis",               confidence: 0.81, notes: "Vendor not on approved supplier list" },
  { id: "19", timestamp: "2026-05-06T10:15:00Z", eventType: "auto-approved",   vendorName: "Pacific Supply",     invoiceRef: "INV-2026-0876", actor: "System",                    confidence: 0.95 },
  { id: "20", timestamp: "2026-05-06T09:00:00Z", eventType: "uploaded",        vendorName: "Pacific Supply",     invoiceRef: "INV-2026-0876", actor: "vendor@pacificsupply.com" },
]

type FilterType = "all" | "uploads" | "auto-processed" | "overrides"

function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso))
}

function formatDateHeading(iso: string) {
  const d = new Date(iso)
  if (d.toDateString() === new Date("2026-05-07").toDateString()) return "Today — May 7, 2026"
  if (d.toDateString() === new Date("2026-05-06").toDateString()) return "Yesterday — May 6, 2026"
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(d)
}

export function AuditLog() {
  const [filter, setFilter] = React.useState<FilterType>("all")
  const [search, setSearch] = React.useState("")

  const filtered = React.useMemo(() => {
    let events = auditEvents
    if (filter === "uploads") {
      events = events.filter(e => e.eventType === "uploaded")
    } else if (filter === "auto-processed") {
      events = events.filter(e => ["auto-approved", "auto-rejected", "needs-review"].includes(e.eventType))
    } else if (filter === "overrides") {
      events = events.filter(e => ["human-approved", "human-rejected", "retry"].includes(e.eventType))
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      events = events.filter(e =>
        e.vendorName.toLowerCase().includes(q) ||
        e.invoiceRef.toLowerCase().includes(q) ||
        e.actor.toLowerCase().includes(q)
      )
    }
    return events
  }, [filter, search])

  const counts = {
    all: auditEvents.length,
    uploads: auditEvents.filter(e => e.eventType === "uploaded").length,
    "auto-processed": auditEvents.filter(e => ["auto-approved", "auto-rejected", "needs-review"].includes(e.eventType)).length,
    overrides: auditEvents.filter(e => ["human-approved", "human-rejected", "retry"].includes(e.eventType)).length,
  }

  // Group into date buckets
  const dateKeys: string[] = []
  const grouped: Record<string, AuditEvent[]> = {}
  for (const event of filtered) {
    const dk = new Date(event.timestamp).toDateString()
    if (!grouped[dk]) { grouped[dk] = []; dateKeys.push(dk) }
    grouped[dk].push(event)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Audit log</h2>
          <p className="text-sm text-muted-foreground">Complete history of all invoice verification activity.</p>
        </div>
        <Button variant="outline" size="sm">
          <HugeiconsIcon icon={Download01Icon} strokeWidth={2} className="mr-2 size-4" />
          Export CSV
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 border-b">
          {(["all", "uploads", "auto-processed", "overrides"] as FilterType[]).map((f) => (
            <Button
              key={f}
              variant="ghost"
              size="sm"
              className={cn(
                "rounded-none border-b-2 border-transparent px-4 capitalize",
                filter === f && "border-primary"
              )}
              onClick={() => setFilter(f)}
            >
              {f.replace("-", " ")}
              <Badge variant="secondary" className="ml-2">
                {counts[f]}
              </Badge>
            </Button>
          ))}
        </div>
        <Input
          placeholder="Search vendor, invoice, actor…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-64"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-24">Time</TableHead>
              <TableHead className="w-36">Event</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead className="w-36">Invoice #</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead className="w-32">Confidence</TableHead>
              <TableHead>Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dateKeys.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  No events found.
                </TableCell>
              </TableRow>
            ) : (
              dateKeys.map((dk) => (
                <React.Fragment key={dk}>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableCell colSpan={7} className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {formatDateHeading(grouped[dk][0].timestamp)}
                    </TableCell>
                  </TableRow>
                  {grouped[dk].map((event) => {
                    const cfg = eventConfig[event.eventType]
                    return (
                      <TableRow key={event.id}>
                        <TableCell className="tabular-nums text-sm text-muted-foreground">
                          {formatTime(event.timestamp)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("gap-1 w-fit", cfg.className)}>
                            <HugeiconsIcon icon={cfg.icon} strokeWidth={2} className="size-3" />
                            {cfg.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">{event.vendorName}</TableCell>
                        <TableCell className="font-mono text-sm">{event.invoiceRef}</TableCell>
                        <TableCell>
                          <span className={cn("text-sm", event.actor === "System" ? "text-muted-foreground" : "font-medium")}>
                            {event.actor}
                          </span>
                        </TableCell>
                        <TableCell>
                          {event.confidence !== undefined ? (
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-12 rounded-full bg-muted overflow-hidden flex-shrink-0">
                                <div
                                  className={cn(
                                    "h-full rounded-full",
                                    event.confidence >= 0.9 ? "bg-emerald-500" :
                                    event.confidence >= 0.7 ? "bg-amber-500" : "bg-rose-500"
                                  )}
                                  style={{ width: `${event.confidence * 100}%` }}
                                />
                              </div>
                              <span className={cn(
                                "tabular-nums text-sm font-semibold",
                                event.confidence >= 0.9 ? "text-emerald-700" :
                                event.confidence >= 0.7 ? "text-amber-700" : "text-rose-700"
                              )}>
                                {Math.round(event.confidence * 100)}%
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs text-sm text-muted-foreground">
                          {event.notes || "—"}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </React.Fragment>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <p className="text-sm text-muted-foreground">
        Showing {filtered.length} of {auditEvents.length} events
      </p>
    </div>
  )
}

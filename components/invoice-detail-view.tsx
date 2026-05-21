"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  CheckmarkCircle01Icon,
  Cancel01Icon,
  AlertCircleIcon,
  Download01Icon,
  Share01Icon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

export type FieldSeverity = "critical" | "warning" | "info"
export type MatchStatus = "exact" | "fuzzy" | "mismatch"

export type FieldComparison = {
  field: string
  fieldKey: string
  invoiceValue: string
  erpValue: string
  matchStatus: MatchStatus
  score: number
  notes: string
  severity: FieldSeverity
}

export type InvoiceDetail = {
  reportId: string
  sessionId: string
  vendorName: string
  processedDate: string
  status: "auto-approved" | "needs-review" | "auto-rejected"
  confidence: number
  recommendation: string
  reasoning: string
  fieldComparisons: FieldComparison[]
  rawData: {
    invoice: Record<string, any>
    erp: Record<string, any>
  }
  evidence?: {
    invoicePdfUrl?: string
    erpPdfUrl?: string
    agentRecordingUrl?: string
    skyvernRecordingUrl?: string
    skyvernScreenshots?: string[]
  }
}

const statusConfig = {
  "auto-approved": {
    label: "Auto-approved",
    icon: CheckmarkCircle01Icon,
    className: "bg-green-100 text-green-800",
  },
  "needs-review": {
    label: "Needs review",
    icon: AlertCircleIcon,
    className: "bg-yellow-100 text-yellow-800",
  },
  "auto-rejected": {
    label: "Auto-rejected",
    icon: Cancel01Icon,
    className: "bg-red-100 text-red-800",
  },
}

const severityConfig = {
  critical: {
    label: "Critical",
    className: "bg-red-100 text-red-800",
  },
  warning: {
    label: "Warning",
    className: "bg-yellow-100 text-yellow-800",
  },
  info: {
    label: "Info",
    className: "bg-blue-100 text-blue-800",
  },
}

const matchStatusConfig = {
  exact: {
    label: "Exact",
    className: "bg-green-100 text-green-800",
  },
  fuzzy: {
    label: "Fuzzy",
    className: "bg-yellow-100 text-yellow-800",
  },
  mismatch: {
    label: "Mismatch",
    className: "bg-red-100 text-red-800",
  },
}

interface InvoiceDetailViewProps {
  invoice: InvoiceDetail
  onApprove?: () => void
  onReject?: (notes: string) => void
}

export function InvoiceDetailView({ invoice, onApprove, onReject }: InvoiceDetailViewProps) {
  const [notes, setNotes] = React.useState("")
  const [activeTab, setActiveTab] = React.useState("comparison")
  
  const config = statusConfig[invoice.status]
  const Icon = config.icon

  // Group fields by severity
  const fieldsBySeverity = React.useMemo(() => {
    const critical = invoice.fieldComparisons.filter(f => f.severity === "critical")
    const warning = invoice.fieldComparisons.filter(f => f.severity === "warning")
    const info = invoice.fieldComparisons.filter(f => f.severity === "info")
    
    return { critical, warning, info }
  }, [invoice.fieldComparisons])

  // Count discrepancies
  const discrepancyCount = invoice.fieldComparisons.filter(
    f => f.matchStatus === "mismatch"
  ).length

  const handleReject = () => {
    if (onReject) {
      onReject(notes)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{invoice.vendorName}</h1>
            <Badge className={config.className}>
              <HugeiconsIcon icon={Icon} strokeWidth={2} className="mr-1 size-3" />
              {config.label}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {invoice.reportId} · processed {new Date(invoice.processedDate).toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <HugeiconsIcon icon={Download01Icon} strokeWidth={2} className="mr-2 size-4" />
            Download PDF
          </Button>
          <Button variant="outline" size="sm">
            <HugeiconsIcon icon={Share01Icon} strokeWidth={2} className="mr-2 size-4" />
            Share
          </Button>
        </div>
      </div>

      {/* Confidence Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-5xl font-bold">
                {Math.round(invoice.confidence * 100)}%
              </CardTitle>
              <CardDescription className="mt-2">Confidence</CardDescription>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-muted-foreground">AI Recommendation</div>
              <div className="mt-1 text-lg font-semibold capitalize">{invoice.recommendation}</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{invoice.reasoning}</p>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="comparison">Field comparison</TabsTrigger>
          <TabsTrigger value="evidence">Evidence</TabsTrigger>
          <TabsTrigger value="reasoning">AI reasoning</TabsTrigger>
          <TabsTrigger value="raw">Raw JSON</TabsTrigger>
        </TabsList>

        {/* Field Comparison Tab */}
        <TabsContent value="comparison" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>ERP comparison</CardTitle>
              <CardDescription>
                {invoice.fieldComparisons.length} fields · {discrepancyCount} discrepancies
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Critical Fields */}
                {fieldsBySeverity.critical.length > 0 && (
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <Badge className={severityConfig.critical.className}>
                        Critical
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {fieldsBySeverity.critical.length}
                      </span>
                    </div>
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="min-w-[150px]">Field</TableHead>
                            <TableHead className="min-w-[200px]">Invoice value</TableHead>
                            <TableHead className="min-w-[200px]">ERP value</TableHead>
                            <TableHead className="min-w-[100px]">Match</TableHead>
                            <TableHead className="min-w-[80px]">Score</TableHead>
                            <TableHead className="min-w-[200px]">Notes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {fieldsBySeverity.critical.map((field) => (
                            <TableRow key={field.fieldKey}>
                              <TableCell className="font-medium">
                                <div className="flex flex-col">
                                  <span>{field.field}</span>
                                  <span className="text-xs text-muted-foreground font-mono">
                                    {field.fieldKey}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="font-mono text-sm max-w-[200px] truncate" title={field.invoiceValue}>
                                {field.invoiceValue}
                              </TableCell>
                              <TableCell className="font-mono text-sm max-w-[200px] truncate" title={field.erpValue}>
                                {field.erpValue}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={matchStatusConfig[field.matchStatus].className}
                                >
                                  {matchStatusConfig[field.matchStatus].label}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <span className="font-medium">{field.score}%</span>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground max-w-[200px]">
                                {field.notes || "—"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}

                {/* Warning Fields */}
                {fieldsBySeverity.warning.length > 0 && (
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <Badge className={severityConfig.warning.className}>
                        Warning
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {fieldsBySeverity.warning.length}
                      </span>
                    </div>
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="min-w-[150px]">Field</TableHead>
                            <TableHead className="min-w-[200px]">Invoice value</TableHead>
                            <TableHead className="min-w-[200px]">ERP value</TableHead>
                            <TableHead className="min-w-[100px]">Match</TableHead>
                            <TableHead className="min-w-[80px]">Score</TableHead>
                            <TableHead className="min-w-[200px]">Notes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {fieldsBySeverity.warning.map((field) => (
                            <TableRow key={field.fieldKey}>
                              <TableCell className="font-medium">
                                <div className="flex flex-col">
                                  <span>{field.field}</span>
                                  <span className="text-xs text-muted-foreground font-mono">
                                    {field.fieldKey}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="font-mono text-sm max-w-[200px] truncate" title={field.invoiceValue}>
                                {field.invoiceValue}
                              </TableCell>
                              <TableCell className="font-mono text-sm max-w-[200px] truncate" title={field.erpValue}>
                                {field.erpValue}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={matchStatusConfig[field.matchStatus].className}
                                >
                                  {matchStatusConfig[field.matchStatus].label}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <span className="font-medium">{field.score}%</span>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground max-w-[200px]">
                                {field.notes || "—"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}

                {/* Info Fields */}
                {fieldsBySeverity.info.length > 0 && (
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <Badge className={severityConfig.info.className}>
                        Info
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {fieldsBySeverity.info.length}
                      </span>
                    </div>
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="min-w-[150px]">Field</TableHead>
                            <TableHead className="min-w-[200px]">Invoice value</TableHead>
                            <TableHead className="min-w-[200px]">ERP value</TableHead>
                            <TableHead className="min-w-[100px]">Match</TableHead>
                            <TableHead className="min-w-[80px]">Score</TableHead>
                            <TableHead className="min-w-[200px]">Notes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {fieldsBySeverity.info.map((field) => (
                            <TableRow key={field.fieldKey}>
                              <TableCell className="font-medium">
                                <div className="flex flex-col">
                                  <span>{field.field}</span>
                                  <span className="text-xs text-muted-foreground font-mono">
                                    {field.fieldKey}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="font-mono text-sm max-w-[200px] truncate" title={field.invoiceValue}>
                                {field.invoiceValue}
                              </TableCell>
                              <TableCell className="font-mono text-sm max-w-[200px] truncate" title={field.erpValue}>
                                {field.erpValue}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={matchStatusConfig[field.matchStatus].className}
                                >
                                  {matchStatusConfig[field.matchStatus].label}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <span className="font-medium">{field.score}%</span>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground max-w-[200px]">
                                {field.notes || "—"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Evidence Tab */}
        <TabsContent value="evidence">
          <div className="space-y-6">
            {/* Agent Recording GIF */}
            {invoice.evidence?.agentRecordingUrl && (
              <Card>
                <CardHeader>
                  <CardTitle>Agent Recording</CardTitle>
                  <CardDescription>
                    Replay of the AI agent navigating the ERP portal to retrieve the invoice
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border overflow-hidden bg-zinc-950">
                    <img
                      src={invoice.evidence.agentRecordingUrl}
                      alt="Agent recording"
                      className="w-full h-auto"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Legacy Skyvern video recording */}
            {invoice.evidence?.skyvernRecordingUrl && (
              <Card>
                <CardHeader>
                  <CardTitle>Automation Recording</CardTitle>
                  <CardDescription>
                    Video recording of the automation retrieving the invoice from the ERP system
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border bg-black">
                    <video
                      src={invoice.evidence.skyvernRecordingUrl}
                      controls
                      className="w-full rounded"
                      preload="metadata"
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Action Screenshots */}
            {invoice.evidence?.skyvernScreenshots && invoice.evidence.skyvernScreenshots.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Action Screenshots</CardTitle>
                  <CardDescription>
                    Screenshots captured during each step of the automation process
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {invoice.evidence.skyvernScreenshots.map((screenshot, index) => (
                      <div key={index} className="rounded-md border overflow-hidden">
                        <img
                          src={screenshot}
                          alt={`Action screenshot ${index + 1}`}
                          className="w-full h-auto"
                        />
                        <div className="p-2 bg-muted text-xs text-muted-foreground">
                          Step {index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Invoice Documents */}
            {(invoice.evidence?.invoicePdfUrl || invoice.evidence?.erpPdfUrl) && (
              <Card>
                <CardHeader>
                  <CardTitle>Invoice Documents</CardTitle>
                  <CardDescription>
                    Download original invoice and ERP-retrieved invoice
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    {invoice.evidence?.invoicePdfUrl && (
                      <Button variant="outline" asChild>
                        <a href={invoice.evidence.invoicePdfUrl} download>
                          <HugeiconsIcon icon={Download01Icon} strokeWidth={2} className="mr-2 size-4" />
                          Download Original Invoice
                        </a>
                      </Button>
                    )}
                    {invoice.evidence?.erpPdfUrl && (
                      <Button variant="outline" asChild>
                        <a href={invoice.evidence.erpPdfUrl} download>
                          <HugeiconsIcon icon={Download01Icon} strokeWidth={2} className="mr-2 size-4" />
                          Download ERP Invoice
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {!invoice.evidence?.invoicePdfUrl &&
              !invoice.evidence?.erpPdfUrl &&
              !invoice.evidence?.agentRecordingUrl &&
              !invoice.evidence?.skyvernRecordingUrl &&
              !invoice.evidence?.skyvernScreenshots?.length && (
              <Card>
                <CardContent className="text-center py-12 text-muted-foreground">
                  No evidence files available for this invoice.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* AI Reasoning Tab */}
        <TabsContent value="reasoning">
          <Card>
            <CardHeader>
              <CardTitle>AI Reasoning</CardTitle>
              <CardDescription>Detailed explanation of the verification decision</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{invoice.reasoning}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Raw JSON Tab */}
        <TabsContent value="raw">
          <Card>
            <CardHeader>
              <CardTitle>Raw JSON Data</CardTitle>
              <CardDescription>Complete invoice and ERP data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="mb-2 text-sm font-medium">Invoice Data</h4>
                <pre className="rounded-md bg-muted p-4 text-xs overflow-auto max-h-96">
                  {JSON.stringify(invoice.rawData.invoice, null, 2)}
                </pre>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-medium">ERP Data</h4>
                <pre className="rounded-md bg-muted p-4 text-xs overflow-auto max-h-96">
                  {JSON.stringify(invoice.rawData.erp, null, 2)}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Override Section */}
      <Card>
        <CardHeader>
          <CardTitle>Override the AI?</CardTitle>
          <CardDescription>Notes are recorded in the audit trail.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Add notes about why you're overriding the AI decision..."
            value={notes}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
            rows={3}
          />
          <div className="flex items-center gap-2">
            <Button onClick={onApprove} className="bg-green-600 hover:bg-green-700">
              <HugeiconsIcon icon={CheckmarkCircle01Icon} strokeWidth={2} className="mr-2 size-4" />
              Approve
            </Button>
            <Button onClick={handleReject} variant="destructive">
              <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="mr-2 size-4" />
              Reject
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowUpDownIcon,
  CheckmarkCircle01Icon,
  Cancel01Icon,
  AlertCircleIcon,
  Loading01Icon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useRetryVerification } from "@/hooks/use-api"

export type InvoiceStatus = "auto-approved" | "needs-review" | "auto-rejected" | "agent_working" | "pending" | "uploaded" | "error"

export type Invoice = {
  id: string
  reportId: string
  vendorName: string
  accountNumber: string
  invoiceNumber: string
  totalAmount: number
  confidence: number
  status: InvoiceStatus
  issueCount: number
  processedDate: string
  sessionId: string
}

const statusConfig = {
  "auto-approved": {
    label: "Auto-approved",
    variant: "default" as const,
    icon: CheckmarkCircle01Icon,
    className: "bg-green-100 text-green-800 hover:bg-green-100",
  },
  "needs-review": {
    label: "Needs review",
    variant: "secondary" as const,
    icon: AlertCircleIcon,
    className: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
  },
  "auto-rejected": {
    label: "Auto-rejected",
    variant: "destructive" as const,
    icon: Cancel01Icon,
    className: "bg-red-100 text-red-800 hover:bg-red-100",
  },
  "agent_working": {
    label: "Agent working",
    variant: "secondary" as const,
    icon: Loading01Icon,
    className: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  },
  "pending": {
    label: "Pending",
    variant: "secondary" as const,
    icon: Loading01Icon,
    className: "bg-gray-100 text-gray-800 hover:bg-gray-100",
  },
  "uploaded": {
    label: "Uploaded",
    variant: "secondary" as const,
    icon: Loading01Icon,
    className: "bg-purple-100 text-purple-800 hover:bg-purple-100",
  },
  "error": {
    label: "Error",
    variant: "destructive" as const,
    icon: Cancel01Icon,
    className: "bg-orange-100 text-orange-800 hover:bg-orange-100",
  },
}

export const columns: ColumnDef<Invoice>[] = [
  {
    accessorKey: "vendorName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2"
        >
          Vendor
          <HugeiconsIcon icon={ArrowUpDownIcon} strokeWidth={2} className="ml-2 size-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const invoice = row.original
      return (
        <div className="flex flex-col">
          <span className="font-medium">{invoice.vendorName}</span>
          <span className="text-xs text-muted-foreground">{invoice.accountNumber}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "invoiceNumber",
    header: "Invoice #",
    cell: ({ row }) => {
      return <span className="font-mono text-sm">{row.getValue("invoiceNumber")}</span>
    },
  },
  {
    accessorKey: "totalAmount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2"
        >
          Amount
          <HugeiconsIcon icon={ArrowUpDownIcon} strokeWidth={2} className="ml-2 size-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("totalAmount"))
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount)
      return <span className="font-medium">{formatted}</span>
    },
  },
  {
    accessorKey: "confidence",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2"
        >
          Confidence
          <HugeiconsIcon icon={ArrowUpDownIcon} strokeWidth={2} className="ml-2 size-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const confidence = row.getValue("confidence") as number
      return (
        <div className="flex items-center gap-2">
          <span className="font-medium">{Math.round(confidence * 100)}%</span>
        </div>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as InvoiceStatus
      const config = statusConfig[status]
      const Icon = config.icon

      return (
        <Badge variant={config.variant} className={cn("gap-1 w-fit", config.className)}>
          <HugeiconsIcon icon={Icon} strokeWidth={2} className={cn("size-3", status === "agent_working" && "animate-spin")} />
          {config.label}
        </Badge>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "issueCount",
    header: "Issues",
    cell: ({ row }) => {
      const count = row.getValue("issueCount") as number
      if (count === 0) return <span className="text-muted-foreground">—</span>
      return (
        <Badge variant="outline" className="font-normal">
          {count}
        </Badge>
      )
    },
  },
  {
    accessorKey: "processedDate",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2"
        >
          Date
          <HugeiconsIcon icon={ArrowUpDownIcon} strokeWidth={2} className="ml-2 size-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue("processedDate"))
      return (
        <span className="text-sm text-muted-foreground">
          {date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </span>
      )
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      return <RetryAction status={row.original.status} sessionId={row.original.sessionId} />
    },
  },
]

function RetryAction({ status, sessionId }: { status: InvoiceStatus; sessionId: string }) {
  const retryMutation = useRetryVerification()
  const terminalStatuses = ["auto-approved", "auto-rejected"]
  const canRetry = !terminalStatuses.includes(status) && status !== "agent_working"

  const handleRetry = (e: React.MouseEvent) => {
    e.stopPropagation()
    retryMutation.mutate(sessionId)
  }

  return (
    <div className="flex items-center gap-2">
      {canRetry && (
        <Button size="sm" variant="outline" className="h-8" onClick={handleRetry}>
          Retry
        </Button>
      )}
    </div>
  )
}

interface ReviewQueueTableProps {
  data: Invoice[]
}

export function ReviewQueueTable({ data }: ReviewQueueTableProps) {
  const router = useRouter()
  const [sessions, setSessions] = React.useState<Invoice[]>(data)
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "processedDate", desc: true }
  ])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})

  // Keep sessions in sync with incoming data prop
  React.useEffect(() => {
    setSessions(data)
  }, [data])

  const table = useReactTable({
    data: sessions,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
    initialState: {
      pagination: {
        pageSize: 20,
      },
    },
  })

  // Calculate stats
  const stats = React.useMemo(() => {
    const needsReview = sessions.filter(i => i.status === "needs-review").length
    const autoRejected = sessions.filter(i => i.status === "auto-rejected").length
    const autoApproved = sessions.filter(i => i.status === "auto-approved").length
    const agentWorking = sessions.filter(i => i.status === "agent_working").length
    
    return {
      total: sessions.length,
      needsReview,
      autoRejected,
      autoApproved,
      agentWorking,
    }
  }, [sessions])

  const handleRowClick = (invoice: Invoice) => {
    router.push(`/queue/${invoice.sessionId}`)
  }

  return (
    <div className="space-y-4">
      {/* Header with stats */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Review queue</h2>
          <p className="text-muted-foreground">
            <span className="font-medium text-yellow-600">{stats.needsReview} flagged for review</span>
            {" · "}
            <span className="font-medium text-red-600">{stats.autoRejected} auto-rejected</span>
            {" awaiting override"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            More filters
          </Button>
          <Button size="sm">
            Upload invoice
          </Button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 border-b">
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "rounded-none border-b-2 border-transparent px-4",
            !columnFilters.find(f => f.id === "status") && "border-primary"
          )}
          onClick={() => setColumnFilters([])}
        >
          All
          <Badge variant="secondary" className="ml-2">
            {stats.total}
          </Badge>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "rounded-none border-b-2 border-transparent px-4",
            columnFilters.find(f => f.id === "status" && (f.value as string[]).includes("needs-review")) && "border-primary"
          )}
          onClick={() => setColumnFilters([{ id: "status", value: ["needs-review"] }])}
        >
          Needs review
          <Badge variant="secondary" className="ml-2">
            {stats.needsReview}
          </Badge>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "rounded-none border-b-2 border-transparent px-4",
            columnFilters.find(f => f.id === "status" && (f.value as string[]).includes("agent_working")) && "border-primary"
          )}
          onClick={() => setColumnFilters([{ id: "status", value: ["agent_working"] }])}
        >
          Agent Working
          <Badge variant="secondary" className="ml-2">
            {stats.agentWorking}
          </Badge>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "rounded-none border-b-2 border-transparent px-4",
            columnFilters.find(f => f.id === "status" && (f.value as string[]).includes("auto-rejected")) && "border-primary"
          )}
          onClick={() => setColumnFilters([{ id: "status", value: ["auto-rejected"] }])}
        >
          Auto-rejected
          <Badge variant="secondary" className="ml-2">
            {stats.autoRejected}
          </Badge>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "rounded-none border-b-2 border-transparent px-4",
            columnFilters.find(f => f.id === "status" && (f.value as string[]).includes("auto-approved")) && "border-primary"
          )}
          onClick={() => setColumnFilters([{ id: "status", value: ["auto-approved"] }])}
        >
          Auto-approved
          <Badge variant="secondary" className="ml-2">
            {stats.autoApproved}
          </Badge>
        </Button>
        <div className="ml-auto">
          <Button variant="ghost" size="sm">
            Last 30 days
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="cursor-pointer"
                  onClick={() => handleRowClick(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No invoices found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {table.getRowModel().rows.length} of {sessions.length} invoices
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

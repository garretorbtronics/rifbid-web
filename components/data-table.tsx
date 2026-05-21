"use client"

import * as React from "react"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
} from "@tanstack/react-table"
import { z } from "zod"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  Loading03Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons"

export const schema = z.object({
  id: z.number(),
  company: z.string(),
  client: z.string(),
  status: z.string(),
  confidence: z.number(),
})

function StatusBadge({ status }: { status: string }) {
  if (status === "Auto-Approved") {
    return (
      <Badge variant="outline" className="px-1.5 text-green-600 border-green-200 dark:text-green-400 dark:border-green-800">
        <HugeiconsIcon icon={CheckmarkCircle01Icon} strokeWidth={2} className="fill-green-500 dark:fill-green-400" />
        {status}
      </Badge>
    )
  }
  if (status === "Rejected") {
    return (
      <Badge variant="outline" className="px-1.5 text-red-600 border-red-200 dark:text-red-400 dark:border-red-800">
        <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
        {status}
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="px-1.5 text-amber-600 border-amber-200 dark:text-amber-400 dark:border-amber-800">
      <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} />
      {status}
    </Badge>
  )
}

const columns: ColumnDef<z.infer<typeof schema>>[] = [
  {
    accessorKey: "company",
    header: "Company Name",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.company}</span>
    ),
  },
  {
    accessorKey: "client",
    header: "Client Name",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.client}</span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "confidence",
    header: "Confidence",
    cell: ({ row }) => {
      const conf = row.original.confidence
      const barColor =
        conf >= 90 ? "bg-emerald-500" : conf >= 70 ? "bg-amber-500" : "bg-rose-500"
      const textColor =
        conf >= 90
          ? "text-emerald-700 dark:text-emerald-400"
          : conf >= 70
            ? "text-amber-700 dark:text-amber-400"
            : "text-rose-700 dark:text-rose-400"
      return (
        <div className="flex items-center gap-2 min-w-[90px]">
          <div className="h-1.5 w-14 rounded-full bg-muted overflow-hidden flex-shrink-0">
            <div
              className={cn("h-full rounded-full", barColor)}
              style={{ width: `${conf}%` }}
            />
          </div>
          <span className={cn("tabular-nums text-sm font-semibold", textColor)}>
            {conf}%
          </span>
        </div>
      )
    },
  },
]

export function DataTable({
  data: initialData,
}: {
  data: z.infer<typeof schema>[]
}) {
  const [data] = React.useState(() => initialData)
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnFilters },
    getRowId: (row) => row.id.toString(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Pending Review</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto p-0">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} colSpan={header.colSpan}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No invoices pending review.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

"use client"

import { Bar, BarChart, CartesianGrid, Cell, ReferenceArea, ReferenceLine, XAxis, YAxis } from "recharts"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const chartData = [
  { confidence: 55, count: 1 },
  { confidence: 65, count: 1 },
  { confidence: 75, count: 4 },
  { confidence: 85, count: 6 },
  { confidence: 92, count: 9 },
  { confidence: 97, count: 7 },
]

const chartConfig = {
  count: { label: "Invoices" },
  approve: { label: "Auto-approve", color: "hsl(142 71% 45%)" },
  review: { label: "Review", color: "hsl(38 92% 50%)" },
  reject: { label: "Reject", color: "hsl(0 84% 60%)" },
} satisfies ChartConfig

function zoneColor(confidence: number) {
  if (confidence >= 90) return "var(--color-approve)"
  if (confidence >= 70) return "var(--color-review)"
  return "var(--color-reject)"
}

export function ChartAreaInteractive() {
  return (
    <Card className="@container/card h-full flex flex-col">
      <CardHeader>
        <CardTitle>Confidence Distribution</CardTitle>
        <CardDescription>28 invoices binned by AI confidence score</CardDescription>
        <CardAction>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Median</div>
            <div className="text-2xl font-semibold tabular-nums">87%</div>
          </div>
        </CardAction>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 px-2 pb-4 sm:px-6">
        <ChartContainer config={chartConfig} className="flex-1 w-full min-h-0">
          <BarChart data={chartData} barSize={30} margin={{ left: -10, right: 10, top: 28, bottom: 0 }}>
            <ReferenceArea x1={45} x2={70} fill="hsl(0 84% 97%)" stroke="none" ifOverflow="hidden" />
            <ReferenceArea x1={70} x2={90} fill="hsl(38 92% 97%)" stroke="none" ifOverflow="hidden" />
            <ReferenceArea x1={90} x2={100} fill="hsl(142 71% 97%)" stroke="none" ifOverflow="hidden" />
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="confidence"
              type="number"
              domain={[45, 100]}
              ticks={[50, 60, 70, 80, 90, 100]}
              tickFormatter={(v) => `${v}%`}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={4}
              allowDecimals={false}
              width={24}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <ReferenceLine
              x={70}
              stroke="var(--color-review)"
              strokeDasharray="4 3"
              label={{ value: "Review ≥70%", position: "insideTopRight", fontSize: 10, fill: "var(--color-review)" }}
            />
            <ReferenceLine
              x={90}
              stroke="var(--color-approve)"
              strokeDasharray="4 3"
              label={{ value: "Auto-approve ≥90%", position: "insideTopLeft", fontSize: 10, fill: "var(--color-approve)" }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={index} fill={zoneColor(entry.confidence)} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
        <div className="grid grid-cols-3 gap-3 border-t pt-3 text-xs">
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground">Above auto-approve</span>
            <span className="text-lg font-semibold tabular-nums">16</span>
            <span className="text-muted-foreground">57% of total</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground">In review band</span>
            <span className="text-lg font-semibold tabular-nums">10</span>
            <span className="text-muted-foreground">70–89% confidence</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground">Below reject</span>
            <span className="text-lg font-semibold tabular-nums">2</span>
            <span className="text-muted-foreground">&lt;70% confidence</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

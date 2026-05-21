"use client"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { HugeiconsIcon } from "@hugeicons/react"
import { ChartUpIcon, ChartDownIcon } from "@hugeicons/core-free-icons"

const cards = [
  {
    label: "Processed today",
    value: "3",
    trend: "+18% vs yesterday",
    trendDir: "up" as const,
    footer: "Auto-approved",
  },
  {
    label: "Auto-approved",
    value: "16",
    trend: "57% of pipeline",
    footer: "Majority auto-processed",
  },
  {
    label: "Pending review",
    value: "6",
    footer: "Awaiting admin decision",
  },
  {
    label: "Rejected",
    value: "2",
    trend: "−3 vs last week",
    trendDir: "down" as const,
    footer: "Fewer rejections this week",
  },
  {
    label: "Avg. confidence",
    value: "86.8%",
    trend: "High accuracy",
    trendDir: "up" as const,
    footer: "Across 28 invoices",
  },
] as const

export function SectionCards() {
  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @3xl/main:grid-cols-3 @5xl/main:grid-cols-5 dark:*:data-[slot=card]:bg-card">
      {cards.map((card) => (
        <Card key={card.label} className="@container/card !py-2 !gap-2" size="sm">
          <CardHeader>
            <CardDescription>{card.label}</CardDescription>
            <CardTitle className="text-xl font-semibold tabular-nums @[250px]/card:text-2xl">
              {card.value}
            </CardTitle>
            {"trend" in card && card.trend && (
              <CardAction>
                <Badge variant="outline" className="gap-1">
                  {"trendDir" in card && card.trendDir === "up" && (
                    <HugeiconsIcon icon={ChartUpIcon} strokeWidth={2} />
                  )}
                  {"trendDir" in card && card.trendDir === "down" && (
                    <HugeiconsIcon icon={ChartDownIcon} strokeWidth={2} />
                  )}
                  {card.trend}
                </Badge>
              </CardAction>
            )}
          </CardHeader>
          <CardFooter className="text-xs text-muted-foreground">
            {card.footer}
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}

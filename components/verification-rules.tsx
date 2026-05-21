"use client"

import * as React from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"

function Switch({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        checked ? "bg-primary" : "bg-input"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-background shadow ring-0 transition duration-200 ease-in-out",
          checked ? "translate-x-4" : "translate-x-0"
        )}
      />
    </button>
  )
}

function ThresholdBar({ reject, approve }: { reject: number; approve: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex h-7 overflow-hidden rounded-lg text-xs font-medium">
        <div
          className="flex items-center justify-center bg-rose-100 text-rose-700 transition-all duration-300"
          style={{ width: `${reject}%` }}
        >
          {reject >= 12 && "Auto-reject"}
        </div>
        <div
          className="flex items-center justify-center bg-amber-100 text-amber-700 transition-all duration-300"
          style={{ width: `${approve - reject}%` }}
        >
          {approve - reject >= 12 && "Needs review"}
        </div>
        <div
          className="flex items-center justify-center bg-emerald-100 text-emerald-700 transition-all duration-300"
          style={{ width: `${100 - approve}%` }}
        >
          {100 - approve >= 12 && "Auto-approve"}
        </div>
      </div>
      <div className="relative h-4 select-none text-[11px] text-muted-foreground">
        <span className="absolute left-0">0%</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${reject}%` }}>{reject}%</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${approve}%` }}>{approve}%</span>
        <span className="absolute right-0">100%</span>
      </div>
    </div>
  )
}

type Rule = {
  id: string
  name: string
  description: string
  enabled: boolean
  inputValue?: number
  inputUnit?: string
  badge: string
  isCustom?: boolean
}

const initialRules: Rule[] = [
  {
    id: "flag-amount",
    name: "Flag high-value invoices",
    description: "Automatically flag invoices above this amount for human review, regardless of confidence score.",
    enabled: true,
    inputValue: 10000,
    inputUnit: "$",
    badge: "Flagging",
  },
  {
    id: "flag-new-vendor",
    name: "Flag first-time vendors",
    description: "Flag invoices from vendors that have never been processed before.",
    enabled: true,
    badge: "Flagging",
  },
  {
    id: "flag-stale",
    name: "Flag stale invoice dates",
    description: "Flag invoices where the invoice date is older than a set number of days.",
    enabled: false,
    inputValue: 30,
    inputUnit: "days",
    badge: "Flagging",
  },
  {
    id: "reject-unknown-vendor",
    name: "Auto-reject unrecognised vendors",
    description: "Automatically reject invoices from vendors that cannot be matched to any record in the ERP system.",
    enabled: true,
    badge: "Rejection",
  },
  {
    id: "reject-duplicate",
    name: "Auto-reject duplicate invoices",
    description: "Automatically reject if the same invoice number has already been processed for this vendor.",
    enabled: true,
    badge: "Rejection",
  },
  {
    id: "require-po",
    name: "Require PO number match",
    description: "Escalate to review if the invoice PO number doesn't match any open purchase order in the ERP.",
    enabled: false,
    badge: "Matching",
  },
  {
    id: "critical-mismatch",
    name: "Flag critical field mismatches",
    description: "Override auto-approve and flag for review when any critical field (amount, vendor, account) has a mismatch.",
    enabled: true,
    badge: "Matching",
  },
]

const badgeStyles: Record<string, string> = {
  Flagging:  "bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100",
  Rejection: "bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-100",
  Matching:  "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100",
  Custom:    "bg-violet-100 text-violet-800 border-violet-200 hover:bg-violet-100",
}

const UNIT_OPTIONS = [
  { value: "$",    label: "$ amount" },
  { value: "days", label: "days" },
  { value: "count",label: "count" },
]

export function VerificationRules() {
  const [autoApproveEnabled, setAutoApproveEnabled] = React.useState(true)
  const [autoRejectEnabled, setAutoRejectEnabled] = React.useState(true)
  const [approveThreshold, setApproveThreshold] = React.useState(90)
  const [rejectThreshold, setRejectThreshold] = React.useState(70)
  const [rules, setRules] = React.useState<Rule[]>(initialRules)
  const [dirty, setDirty] = React.useState(false)

  // New rule dialog state
  const [addOpen, setAddOpen] = React.useState(false)
  const [newName, setNewName] = React.useState("")
  const [newDesc, setNewDesc] = React.useState("")
  const [newCategory, setNewCategory] = React.useState("Flagging")
  const [newHasValue, setNewHasValue] = React.useState(false)
  const [newUnit, setNewUnit] = React.useState("$")
  const [newDefaultValue, setNewDefaultValue] = React.useState("100")

  function markDirty() { setDirty(true) }

  function toggleRule(id: string) {
    setRules(r => r.map(rule => rule.id === id ? { ...rule, enabled: !rule.enabled } : rule))
    markDirty()
  }

  function setRuleInput(id: string, raw: string) {
    setRules(r => r.map(rule => rule.id === id ? { ...rule, inputValue: parseInt(raw) || 0 } : rule))
    markDirty()
  }

  function deleteRule(id: string) {
    setRules(r => r.filter(rule => rule.id !== id))
    markDirty()
  }

  function handleApproveThreshold(raw: string) {
    setApproveThreshold(Math.min(100, Math.max(rejectThreshold + 1, parseInt(raw) || 0)))
    markDirty()
  }

  function handleRejectThreshold(raw: string) {
    setRejectThreshold(Math.min(approveThreshold - 1, Math.max(0, parseInt(raw) || 0)))
    markDirty()
  }

  function resetDialog() {
    setNewName("")
    setNewDesc("")
    setNewCategory("Flagging")
    setNewHasValue(false)
    setNewUnit("$")
    setNewDefaultValue("100")
  }

  function handleAddRule() {
    if (!newName.trim()) return
    const newRule: Rule = {
      id: `custom-${Date.now()}`,
      name: newName.trim(),
      description: newDesc.trim() || "Custom rule.",
      enabled: true,
      badge: "Custom",
      ...(newHasValue ? { inputValue: parseInt(newDefaultValue) || 0, inputUnit: newUnit } : {}),
      isCustom: true,
    }
    setRules(r => [...r, newRule])
    markDirty()
    resetDialog()
    setAddOpen(false)
    toast.success(`Rule "${newRule.name}" added`)
  }

  function handleSave() {
    toast.success("Verification rules saved")
    setDirty(false)
  }

  function handleDiscard() {
    setAutoApproveEnabled(true)
    setAutoRejectEnabled(true)
    setApproveThreshold(90)
    setRejectThreshold(70)
    setRules(initialRules)
    setDirty(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Verification rules</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure how the AI processes and classifies invoices.
        </p>
      </div>

      {/* Confidence thresholds */}
      <Card>
        <CardHeader>
          <CardTitle>Confidence thresholds</CardTitle>
          <CardDescription>
            Define the score boundaries that determine how each invoice is handled.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <ThresholdBar reject={rejectThreshold} approve={approveThreshold} />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Auto-approve</p>
                  <p className="text-xs text-muted-foreground">Confidence ≥ threshold</p>
                </div>
                <Switch
                  checked={autoApproveEnabled}
                  onCheckedChange={(v) => { setAutoApproveEnabled(v); markDirty() }}
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    type="number"
                    min={rejectThreshold + 1}
                    max={100}
                    value={approveThreshold}
                    onChange={(e) => handleApproveThreshold(e.target.value)}
                    disabled={!autoApproveEnabled}
                    className="pr-8"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
                </div>
                <span className="text-sm text-muted-foreground">and above</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Auto-reject</p>
                  <p className="text-xs text-muted-foreground">Confidence &lt; threshold</p>
                </div>
                <Switch
                  checked={autoRejectEnabled}
                  onCheckedChange={(v) => { setAutoRejectEnabled(v); markDirty() }}
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    type="number"
                    min={0}
                    max={approveThreshold - 1}
                    value={rejectThreshold}
                    onChange={(e) => handleRejectThreshold(e.target.value)}
                    disabled={!autoRejectEnabled}
                    className="pr-8"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
                </div>
                <span className="text-sm text-muted-foreground">and below</span>
              </div>
            </div>
          </div>

          {!autoApproveEnabled && !autoRejectEnabled && (
            <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Both auto-approve and auto-reject are disabled. All invoices will be sent for manual review.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Flagging & rejection rules */}
      <Card>
        <CardHeader>
          <CardTitle>Flagging &amp; rejection rules</CardTitle>
          <CardDescription>
            Additional conditions that override the confidence threshold and trigger specific actions.
          </CardDescription>
          <CardAction>
            <Dialog open={addOpen} onOpenChange={(o) => { setAddOpen(o); if (!o) resetDialog() }}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">Add rule</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add custom rule</DialogTitle>
                  <DialogDescription>
                    Define a new condition that will be checked on every invoice.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="rule-name">Rule name</Label>
                    <Input
                      id="rule-name"
                      placeholder="e.g. Flag invoices missing tax ID"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="rule-desc">Description</Label>
                    <Textarea
                      id="rule-desc"
                      placeholder="Describe when and why this rule triggers…"
                      rows={3}
                      value={newDesc}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewDesc(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="rule-category">Category</Label>
                    <Select value={newCategory} onValueChange={setNewCategory}>
                      <SelectTrigger id="rule-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Flagging">Flagging — send to review queue</SelectItem>
                        <SelectItem value="Rejection">Rejection — auto-reject invoice</SelectItem>
                        <SelectItem value="Matching">Matching — ERP field check</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center gap-3 rounded-md border px-4 py-3">
                    <Switch checked={newHasValue} onCheckedChange={setNewHasValue} />
                    <div>
                      <p className="text-sm font-medium">Has configurable threshold</p>
                      <p className="text-xs text-muted-foreground">Allow a numeric value to be set for this rule</p>
                    </div>
                  </div>

                  {newHasValue && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="rule-unit">Unit type</Label>
                        <Select value={newUnit} onValueChange={setNewUnit}>
                          <SelectTrigger id="rule-unit">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {UNIT_OPTIONS.map(o => (
                              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="rule-default">Default value</Label>
                        <Input
                          id="rule-default"
                          type="number"
                          value={newDefaultValue}
                          onChange={(e) => setNewDefaultValue(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddRule} disabled={!newName.trim()}>Add rule</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardAction>
        </CardHeader>

        <CardContent className="divide-y p-0">
          {rules.map((rule) => (
            <div key={rule.id} className="flex items-start gap-4 px-6 py-4">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <p className={cn("text-sm font-medium", !rule.enabled && "text-muted-foreground")}>
                    {rule.name}
                  </p>
                  <Badge variant="outline" className={cn("shrink-0 px-1.5 py-0 text-[11px]", badgeStyles[rule.badge])}>
                    {rule.badge}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{rule.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2 pt-0.5">
                {rule.inputValue !== undefined && rule.enabled && (
                  <div className="flex items-center gap-1.5">
                    {rule.inputUnit === "$" && <span className="text-sm text-muted-foreground">$</span>}
                    <Input
                      type="number"
                      value={rule.inputValue}
                      onChange={(e) => setRuleInput(rule.id, e.target.value)}
                      className="h-8 w-24 text-sm"
                    />
                    {rule.inputUnit !== "$" && (
                      <span className="text-sm text-muted-foreground">{rule.inputUnit}</span>
                    )}
                  </div>
                )}
                <Switch checked={rule.enabled} onCheckedChange={() => toggleRule(rule.id)} />
                {rule.isCustom && (
                  <button
                    onClick={() => deleteRule(rule.id)}
                    className="ml-1 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label="Remove rule"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={!dirty}>
          Save changes
        </Button>
        {dirty ? (
          <Button variant="ghost" onClick={handleDiscard}>Discard</Button>
        ) : (
          <p className="text-sm text-muted-foreground">All changes saved</p>
        )}
      </div>
    </div>
  )
}

"use client"

import * as React from "react"
import { toast } from "sonner"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

type TeamRole = "Admin" | "Reviewer" | "Viewer"
type MemberStatus = "active" | "invited" | "inactive"

type TeamMember = {
  id: string
  name: string
  email: string
  role: TeamRole
  status: MemberStatus
  lastActiveIso: string
  reviewsCount: number
}

const roleStyles: Record<TeamRole, string> = {
  Admin:    "bg-violet-100 text-violet-800 border-violet-200 hover:bg-violet-100",
  Reviewer: "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100",
  Viewer:   "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-100",
}

const statusStyles: Record<MemberStatus, { dot: string; label: string }> = {
  active:   { dot: "bg-emerald-500", label: "Active" },
  invited:  { dot: "bg-amber-400",   label: "Invited" },
  inactive: { dot: "bg-gray-300",    label: "Inactive" },
}

const avatarColors = [
  "bg-violet-100 text-violet-700",
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700",
  "bg-teal-100 text-teal-700",
]

const members: TeamMember[] = [
  { id: "1", name: "Sarah Chen",       email: "sarah.chen@rifbid.com",    role: "Admin",    status: "active",   lastActiveIso: "2026-05-07T14:30:00Z", reviewsCount: 48 },
  { id: "2", name: "Marcus Williams",  email: "m.williams@rifbid.com",    role: "Admin",    status: "active",   lastActiveIso: "2026-05-07T12:15:00Z", reviewsCount: 31 },
  { id: "3", name: "John Davis",       email: "j.davis@rifbid.com",       role: "Reviewer", status: "active",   lastActiveIso: "2026-05-06T09:00:00Z", reviewsCount: 22 },
  { id: "4", name: "Emily Rodriguez",  email: "e.rodriguez@rifbid.com",   role: "Reviewer", status: "active",   lastActiveIso: "2026-05-04T16:45:00Z", reviewsCount: 15 },
  { id: "5", name: "Alex Kim",         email: "a.kim@rifbid.com",         role: "Viewer",   status: "invited",  lastActiveIso: "2026-05-05T00:00:00Z", reviewsCount: 0  },
  { id: "6", name: "Rachel Thompson",  email: "r.thompson@rifbid.com",    role: "Reviewer", status: "inactive", lastActiveIso: "2026-04-25T11:20:00Z", reviewsCount: 8  },
]

function initials(name: string) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
}

function relativeTime(iso: string, status: MemberStatus): string {
  if (status === "invited") return "Invitation pending"
  const diffMs = new Date("2026-05-07T15:00:00Z").getTime() - new Date(iso).getTime()
  const h = Math.floor(diffMs / 3_600_000)
  const d = Math.floor(h / 24)
  if (h < 1) return "Just now"
  if (h < 24) return `${h}h ago`
  if (d === 1) return "Yesterday"
  return `${d}d ago`
}

export function TeamMembers() {
  const [inviteOpen, setInviteOpen] = React.useState(false)
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState("Reviewer")

  const stats = {
    total:    members.length,
    admins:   members.filter(m => m.role === "Admin").length,
    reviewers:members.filter(m => m.role === "Reviewer").length,
    pending:  members.filter(m => m.status === "invited").length,
  }

  function handleInvite() {
    if (!email.trim()) return
    toast.success(`Invitation sent to ${email}`)
    setEmail("")
    setInviteOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Team</h2>
          <p className="text-sm text-muted-foreground">Manage members and their access levels.</p>
        </div>
        <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
          <DialogTrigger asChild>
            <Button size="sm">Invite member</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Invite team member</DialogTitle>
              <DialogDescription>
                They'll receive an email with a link to join your workspace.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="invite-email">Email address</Label>
                <Input
                  id="invite-email"
                  type="email"
                  placeholder="colleague@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleInvite()}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="invite-role">Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger id="invite-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Admin">Admin — full access + settings</SelectItem>
                    <SelectItem value="Reviewer">Reviewer — can override AI decisions</SelectItem>
                    <SelectItem value="Viewer">Viewer — read-only access</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
              <Button onClick={handleInvite}>Send invitation</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total members",  value: stats.total,     sub: "Across all roles" },
          { label: "Admins",         value: stats.admins,    sub: "Full access" },
          { label: "Reviewers",      value: stats.reviewers, sub: "Can override AI" },
          { label: "Pending invites",value: stats.pending,   sub: "Awaiting sign-up" },
        ].map((s) => (
          <Card key={s.label} className="shadow-none">
            <CardHeader className="px-4 pb-1 pt-4">
              <CardDescription className="text-xs">{s.label}</CardDescription>
              <CardTitle className="text-3xl font-bold">{s.value}</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 text-xs text-muted-foreground">{s.sub}</CardContent>
          </Card>
        ))}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last active</TableHead>
              <TableHead className="text-right">Reviews</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m, i) => {
              const ss = statusStyles[m.status]
              return (
                <TableRow key={m.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className={cn("text-xs font-semibold", avatarColors[i % avatarColors.length])}>
                          {initials(m.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="text-sm font-medium">{m.name}</div>
                        <div className="text-xs text-muted-foreground">{m.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("font-normal", roleStyles[m.role])}>
                      {m.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={cn("h-2 w-2 rounded-full", ss.dot)} />
                      <span className="text-sm text-muted-foreground">{ss.label}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {relativeTime(m.lastActiveIso, m.status)}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="tabular-nums text-sm font-medium">
                      {m.reviewsCount > 0 ? m.reviewsCount : "—"}
                    </span>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { useCreateRequest } from "@/hooks/use-api"

interface RequestInformationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RequestInformationModal({
  open,
  onOpenChange,
}: RequestInformationModalProps) {
  const [email, setEmail] = React.useState("")
  const createRequest = useCreateRequest()

  function handleSubmit() {
    if (!email) return

    createRequest.mutate(
      { vendor_email: email },
      {
        onSuccess: () => {
          toast.success("Invoice request sent successfully")
          onOpenChange(false)
          setEmail("")
        },
        onError: (error: Error) => {
          toast.error(error.message || "Failed to send request")
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request Information</DialogTitle>
          <DialogDescription>
            Enter the recipient's email to request an invoice.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-5 py-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              disabled={!email || createRequest.isPending}
              onClick={handleSubmit}
            >
              {createRequest.isPending ? "Sending…" : "Send Request"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}

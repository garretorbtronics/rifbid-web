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

interface RequestInvoiceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RequestInvoiceModal({
  open,
  onOpenChange,
}: RequestInvoiceModalProps) {
  const [vendorEmail, setVendorEmail] = React.useState("")
  const [emailError, setEmailError] = React.useState("")

  const createRequest = useCreateRequest()

  function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  function handleEmailChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value
    setVendorEmail(value)
    if (value && !validateEmail(value)) {
      setEmailError("Please enter a valid email address")
    } else {
      setEmailError("")
    }
  }

  function resetForm() {
    setVendorEmail("")
    setEmailError("")
  }

  function handleSubmit() {
    if (!validateEmail(vendorEmail)) {
      setEmailError("Please enter a valid email address")
      return
    }

    createRequest.mutate(
      { vendor_email: vendorEmail },
      {
        onSuccess: () => {
          toast.success("Invoice request sent successfully")
          resetForm()
          onOpenChange(false)
        },
        onError: (error: Error) => {
          toast.error(error.message || "Failed to send invoice request")
        },
      }
    )
  }

  const isFormValid = vendorEmail && validateEmail(vendorEmail)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request Invoice</DialogTitle>
          <DialogDescription>
            Enter the vendor&apos;s email to request an invoice upload.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="vendor-email">Vendor Email</Label>
            <Input
              id="vendor-email"
              type="email"
              placeholder="vendor@company.com"
              value={vendorEmail}
              onChange={handleEmailChange}
            />
            {emailError && (
              <p className="text-xs text-destructive">{emailError}</p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!isFormValid || createRequest.isPending}
              onClick={handleSubmit}
            >
              {createRequest.isPending ? "Sending..." : "Send Request"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}

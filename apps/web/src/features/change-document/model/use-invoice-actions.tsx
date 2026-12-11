"use client"

import { type InvoiceDetails } from "@serdeo/contracts/billing"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import {
  CopyIcon,
  DeleteIcon,
  EditIcon,
  PaymentIcon,
  SendIcon,
  UndoIcon,
} from "@serdeo/ui/icons"
import { CloseIcon } from "@serdeo/ui/marks"
import { useCan } from "@/shared/auth"
import { routes } from "@/shared/routes"
import { PaymentForm } from "../ui/payment-form"
import { RefundForm } from "../ui/refund-form"
import { useDocumentActions } from "./use-document-actions"

export function useInvoiceActions(invoice: InvoiceDetails) {
  const router = useRouter()
  const can = useCan()
  const [form, setForm] = useState<"payment" | "refund">()
  const { status, balance, paid } = invoice
  const manage = can("invoice.manage")
  const isDraft = status === "draft"
  const close = () => setForm(undefined)

  const { windows, ...actions } = useDocumentActions("invoices", invoice, [
    {
      id: "edit",
      icon: EditIcon,
      when: manage && isDraft,
      main: true,
      quiet: true,
      onSelect: () => router.push(routes.editInvoice(invoice.id)),
    },
    {
      id: "issue",
      icon: SendIcon,
      when: can("invoice.issue") && isDraft,
      main: true,
    },
    {
      id: "remind",
      icon: SendIcon,
      when: manage && balance > 0,
      main: true,
      quiet: true,
      instant: true,
    },
    {
      id: "payment",
      icon: PaymentIcon,
      when: can("payment.record") && balance > 0,
      main: true,
      onSelect: () => setForm("payment"),
    },
    {
      id: "correct",
      icon: CopyIcon,
      when: manage && status === "void",
      main: true,
      instant: true,
    },
    {
      id: "refund",
      icon: UndoIcon,
      when: can("payment.refund") && paid > 0 && !isDraft,
      onSelect: () => setForm("refund"),
    },
    {
      id: "void",
      icon: CloseIcon,
      when: can("invoice.issue") && !isDraft && status !== "void",
      reason: true,
      destructive: true,
    },
    {
      id: "delete",
      icon: DeleteIcon,
      when: manage && isDraft,
      destructive: true,
    },
  ])

  return {
    ...actions,
    windows: (
      <>
        {windows}
        <Dialog open={!!form} onOpenChange={(next) => !next && close()}>
          <DialogContent className="sm:max-w-lg">
            {form === "refund" ? (
              <RefundForm invoice={invoice} onDone={close} />
            ) : (
              <PaymentForm invoice={invoice} onDone={close} />
            )}
          </DialogContent>
        </Dialog>
      </>
    ),
  }
}

"use client"

import { type QuoteDetails } from "@serdeo/contracts/billing"
import { useRouter } from "next/navigation"

import {
  CopyIcon,
  DeleteIcon,
  EditIcon,
  InvoiceIcon,
  PaymentIcon,
  SendIcon,
  SuccessIcon,
} from "@serdeo/ui/icons"
import { CloseIcon } from "@serdeo/ui/marks"
import { useCan } from "@/shared/auth"
import { routes } from "@/shared/routes"
import { useDocumentActions } from "./use-document-actions"

export function useQuoteActions(quote: QuoteDetails) {
  const router = useRouter()
  const can = useCan()
  const { status, version, invoice, depositDue } = quote
  const manage = can("quote.manage")
  const isDraft = status === "draft"
  const isOpen =
    status === "sent" || status === "viewed" || status === "changes"
  const edit = () => router.push(routes.editQuote(quote.id))

  return useDocumentActions("quotes", quote, [
    {
      id: "edit",
      icon: EditIcon,
      when: manage && isDraft,
      main: true,
      quiet: true,
      onSelect: edit,
    },
    { id: "send", icon: SendIcon, when: manage && isDraft, main: true },
    {
      id: "revise",
      icon: EditIcon,
      when: manage && (isOpen || status === "expired"),
      main: true,
      quiet: status !== "changes" && status !== "expired",
      onSelect: edit,
    },
    {
      id: "invoice",
      icon: InvoiceIcon,
      when: can("invoice.manage") && status === "approved" && !invoice,
      main: true,
      instant: true,
    },
    {
      id: "deposit",
      icon: PaymentIcon,
      when: can("payment.record") && depositDue,
    },
    { id: "approve", icon: SuccessIcon, when: manage && isOpen, reason: true },
    { id: "resend", icon: SendIcon, when: manage && isOpen, instant: true },
    { id: "copy", icon: CopyIcon, when: manage, instant: true },
    {
      id: "decline",
      icon: CloseIcon,
      when: manage && isOpen,
      destructive: true,
    },
    {
      id: "delete",
      icon: DeleteIcon,
      when: manage && isDraft && version === 1,
      destructive: true,
    },
  ])
}

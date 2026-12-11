"use client"

import {
  type Invoice,
  type Payment,
  type Quote,
} from "@serdeo/contracts/billing"
import { useTranslations } from "next-intl"

import { StatusBadge, type Tone } from "@serdeo/ui/patterns/status-badge"

const quoteTones: Record<Quote["status"], Tone> = {
  draft: "neutral",
  sent: "blue",
  viewed: "violet",
  changes: "amber",
  approved: "green",
  declined: "red",
  expired: "neutral",
}

const invoiceTones: Record<Invoice["status"], Tone> = {
  draft: "neutral",
  unpaid: "blue",
  partial: "amber",
  overdue: "red",
  paid: "green",
  void: "neutral",
}

const paymentTones: Record<Payment["status"], Tone> = {
  received: "green",
  refunded: "violet",
  failed: "red",
}

export function QuoteStatusBadge({ status }: { status: Quote["status"] }) {
  const t = useTranslations("billing.quoteStatus")
  return <StatusBadge tone={quoteTones[status]}>{t(status)}</StatusBadge>
}

export function InvoiceStatusBadge({ status }: { status: Invoice["status"] }) {
  const t = useTranslations("billing.invoiceStatus")
  return <StatusBadge tone={invoiceTones[status]}>{t(status)}</StatusBadge>
}

export function PaymentStatusBadge({ status }: { status: Payment["status"] }) {
  const t = useTranslations("billing.paymentStatus")
  return <StatusBadge tone={paymentTones[status]}>{t(status)}</StatusBadge>
}

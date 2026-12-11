import {
  type Invoice,
  type InvoiceDetails,
  type Payment,
  type Quote,
  type QuoteDetails,
} from "@serdeo/contracts/billing"

import { Problem } from "../http"
import {
  balanceOf,
  dueOn,
  invoiceStatus,
  paidOn,
  quoteStatus,
  totalsOf,
  type StoredInvoice,
  type StoredPayment,
  type StoredQuote,
} from "./billing"
import { currency, type Workspace } from "./workspace"

const customerOf = (
  workspace: Workspace,
  { customerId }: { customerId: string },
) => {
  const found = workspace.customers.find(({ id }) => id === customerId)
  if (!found) throw new Problem("not-found")
  const { id, name, address, phone } = found
  return { id, name, address, phone }
}

const paper = (workspace: Workspace, stored: StoredInvoice | StoredQuote) => ({
  business: workspace.business,
  customer: customerOf(workspace, stored),
  lines: stored.lines,
  discount: stored.discount,
  taxRate: workspace.billing.taxRate,
  days: stored.days,
  note: stored.note,
  link: stored.token && `/p/${stored.token}`,
})

const reference = (found?: { id: string; number: string }) =>
  found ? { id: found.id, number: found.number } : null

export function toQuote(workspace: Workspace, stored: StoredQuote): Quote {
  const { id, name } = customerOf(workspace, stored)
  return {
    id: stored.id,
    number: stored.number,
    status: quoteStatus(stored),
    customer: { id, name },
    currency,
    total: totalsOf(workspace, stored).total,
    created: stored.created,
    validUntil: stored.validUntil,
    depositDue:
      stored.status === "approved" && stored.deposit > 0 && !stored.depositPaid,
  }
}

export const toQuoteDetails = (
  workspace: Workspace,
  stored: StoredQuote,
): QuoteDetails => ({
  ...toQuote(workspace, stored),
  ...paper(workspace, stored),
  version: stored.version,
  deposit: stored.deposit,
  depositPaid: stored.depositPaid,
  signedBy: stored.signedBy,
  message: stored.message,
  invoice: reference(
    workspace.invoices.find(
      ({ quoteId, state }) => quoteId === stored.id && state !== "void",
    ),
  ),
})

export function toInvoice(
  workspace: Workspace,
  stored: StoredInvoice,
): Invoice {
  const { id, name } = customerOf(workspace, stored)
  return {
    id: stored.id,
    number: stored.number,
    status: invoiceStatus(workspace, stored),
    customer: { id, name },
    currency,
    total: totalsOf(workspace, stored).total,
    balance: balanceOf(workspace, stored),
    issued: stored.issued,
    due: dueOn(stored),
  }
}

const toPaymentFacts = ({ failed, ...payment }: StoredPayment) => ({
  ...payment,
  status: failed
    ? ("failed" as const)
    : payment.refunded
      ? ("refunded" as const)
      : ("received" as const),
})

export const toInvoiceDetails = (
  workspace: Workspace,
  stored: StoredInvoice,
): InvoiceDetails => ({
  ...toInvoice(workspace, stored),
  ...paper(workspace, stored),
  paid: paidOn(stored),
  payments: stored.payments.map(toPaymentFacts).reverse(),
  job: reference(workspace.jobs.find(({ id }) => id === stored.jobId)),
  quote: reference(workspace.quotes.find(({ id }) => id === stored.quoteId)),
  voidReason: stored.voidReason,
})

export const toPayments = (workspace: Workspace): Payment[] =>
  workspace.invoices.flatMap((stored) => {
    const { id, number, customer } = toInvoice(workspace, stored)
    return stored.payments.map((payment) => ({
      ...toPaymentFacts(payment),
      customer,
      invoice: { id, number },
      currency,
    }))
  })

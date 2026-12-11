import { z } from "zod"

import { id, isoDate, money, note, text } from "./fields"
import { listOf } from "./list"

/* Quotes, invoices and payments. Quantities and rates are in hundredths: 1.5 is 150, 8.25% is 825. */

const must = (test: (value: number) => boolean, message: string) =>
  z.number().int().refine(test, { params: { message } })

const amount = must((value) => value >= 0 && value <= 1e10, "amount")
const aboveZero = must((value) => value > 0 && value <= 1e10, "aboveZero")
const percent = must((value) => value >= 0 && value <= 10_000, "percent")

/** The page a customer opens without signing in. Empty until the document is sent. */
const customerLink = z.union([z.literal(""), z.string().regex(/^\/p\/[\w-]+$/)])

export const documentLineInput = z.object({
  name: text(160),
  quantity: aboveZero,
  price: amount,
  optional: z.boolean(),
})

/** One form for quotes and invoices. An invoice has no deposit and no optional lines. */
export const documentInput = z.object({
  customerId: id,
  lines: z.array(documentLineInput).min(1).max(50),
  discount: percent,
  deposit: percent,
  /** A quote is valid, or an invoice can be paid, for this many days. */
  days: z.number().int().min(0).max(365),
  note: note(1000),
})

export const billingSettings = z.object({
  currency: z.string(),
  taxRate: z.number().int(),
  quoteDays: z.number().int(),
  invoiceDays: z.number().int(),
})

const person = z.object({ id, name: z.string() })
const reference = z.object({ id, number: z.string() }).nullable()

const documentLine = z.object({
  id,
  name: z.string(),
  quantity: z.number().int(),
  price: money,
  optional: z.boolean(),
  chosen: z.boolean(),
})

/** What is printed on the paper. */
const paper = {
  business: z.object({
    name: z.string(),
    address: z.string(),
    phone: z.string(),
    taxNumber: z.string(),
  }),
  customer: person.extend({ address: z.string(), phone: z.string() }),
  lines: z.array(documentLine),
  discount: z.number().int(),
  taxRate: z.number().int(),
  days: z.number().int(),
  note: z.string(),
}

export const quoteStatuses = [
  "draft",
  "sent",
  "viewed",
  "changes",
  "approved",
  "declined",
  "expired",
] as const
export const quoteViews = ["all", "open", "approved", "draft"] as const
export const quoteSorts = ["number", "customer", "created", "total"] as const

export const quote = z.object({
  id,
  number: z.string(),
  status: z.enum(quoteStatuses),
  customer: person,
  currency: z.string(),
  total: money,
  created: isoDate,
  validUntil: isoDate,
  /** Approved, but the deposit has not arrived. */
  depositDue: z.boolean(),
})

export const quoteDetails = quote.extend({
  ...paper,
  version: z.number().int(),
  deposit: z.number().int(),
  depositPaid: z.boolean(),
  signedBy: z.string(),
  message: z.string(),
  invoice: reference,
  /** Opens the customer page. Empty while it is a draft. */
  link: customerLink,
})

export const invoiceStatuses = [
  "draft",
  "unpaid",
  "partial",
  "overdue",
  "paid",
  "void",
] as const
export const invoiceViews = ["all", "unpaid", "overdue", "draft"] as const
export const invoiceSorts = [
  "number",
  "customer",
  "due",
  "total",
  "balance",
] as const

export const invoice = z.object({
  id,
  /** Given when it is issued, without gaps. */
  number: z.string(),
  status: z.enum(invoiceStatuses),
  customer: person,
  currency: z.string(),
  total: money,
  balance: money,
  issued: isoDate.nullable(),
  due: isoDate.nullable(),
})

export const manualMethods = ["cash", "bank", "cheque"] as const
export const paymentMethods = ["card", ...manualMethods] as const
export const paymentStatuses = ["received", "refunded", "failed"] as const

const paymentFacts = z.object({
  id,
  amount: money,
  refunded: money,
  method: z.enum(paymentMethods),
  status: z.enum(paymentStatuses),
  date: isoDate,
  reference: z.string(),
})

export const invoiceDetails = invoice.extend({
  ...paper,
  paid: money,
  payments: z.array(paymentFacts),
  job: reference,
  quote: reference,
  voidReason: z.string(),
  link: customerLink,
})

export const paymentViews = ["all", "received", "refunded", "failed"] as const
export const paymentSorts = ["date", "customer", "amount"] as const

export const payment = paymentFacts.extend({
  customer: person,
  invoice: z.object({ id, number: z.string() }),
  currency: z.string(),
})

export const quoteList = listOf(quote)
export const invoiceList = listOf(invoice)
export const paymentList = listOf(payment)

/** The figures above a list. */
export const billingSummary = z.object({
  currency: z.string(),
  figures: z.record(
    z.string(),
    z.object({ amount: money, count: z.number().int() }),
  ),
})

export const manualPaymentInput = z.object({
  amount: aboveZero,
  method: z.enum(manualMethods),
  date: isoDate,
  reference: note(80),
})

export const refundInput = z.object({
  paymentId: id,
  amount: aboveZero,
  reason: text(500),
})

/** The document to show after an action. No ID means it is gone. */
export const documentReference = z.object({
  kind: z.enum(["quotes", "invoices"]),
  id: z.string(),
})

/** What a customer sees through the link, without signing in. */
export const customerDocument = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("quote"),
    ...quoteDetails.omit({ link: true, invoice: true }).shape,
  }),
  z.object({
    kind: z.literal("invoice"),
    ...invoiceDetails.omit({
      link: true,
      job: true,
      quote: true,
      payments: true,
    }).shape,
  }),
])

export const approveQuoteInput = z.object({
  name: text(80),
  accepted: z.boolean().refine(Boolean, { params: { message: "accept" } }),
  /** IDs of the optional lines. */
  chosen: z.array(id),
})

export const quoteAnswer = z.discriminatedUnion("answer", [
  approveQuoteInput.extend({ answer: z.literal("approve") }),
  z.object({ answer: z.literal("changes"), message: text(500) }),
  z.object({ answer: z.literal("decline") }),
])

/** The payment page of Stripe or Tap. */
/**
 * Where the pay button goes: our own checkout page, or Stripe or Tap.
 * Checked here, so a wrong answer from the server never sends a customer elsewhere.
 */
export const checkout = z.object({
  url: z
    .string()
    .refine(
      (url) =>
        /^\/(?![/\\])\S*$/.test(url) ||
        /^https:\/\/(checkout\.stripe\.com|([a-z0-9-]+\.)?tap\.company)\//.test(
          url,
        ),
    ),
})

export type BillingSettings = z.infer<typeof billingSettings>
export type CustomerDocument = z.infer<typeof customerDocument>
export type DocumentInput = z.output<typeof documentInput>
export type DocumentKind = z.infer<typeof documentReference>["kind"]
export type Invoice = z.infer<typeof invoice>
export type InvoiceDetails = z.infer<typeof invoiceDetails>
export type Payment = z.infer<typeof payment>
export type Quote = z.infer<typeof quote>
export type QuoteDetails = z.infer<typeof quoteDetails>

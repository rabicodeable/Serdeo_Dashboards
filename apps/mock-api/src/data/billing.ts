import {
  type InvoiceDetails,
  type QuoteDetails,
} from "@serdeo/contracts/billing"
import { type Settings } from "@serdeo/contracts/settings"
import { documentTotals } from "@serdeo/domain/document"
import { randomBytes } from "node:crypto"

import { addDays, dayFromToday } from "./dates"
import { type StoredJob, type Workspace } from "./workspace"

/* Quotes, invoices and payments: sample data and the rules around them. */

type Line = QuoteDetails["lines"][number]
export type StoredPayment = Omit<
  InvoiceDetails["payments"][number],
  "status"
> & {
  failed: boolean
}

type StoredDocument = {
  id: string
  number: string
  customerId: string
  lines: Line[]
  discount: number
  days: number
  note: string
  token: string
  /** Fixed when it is written. New settings never change an old document. */
  taxRate: number
  /** Filled in when it is sent or issued. */
  business?: Settings["profile"]
}

export type StoredInvoice = StoredDocument & {
  state: "draft" | "issued" | "void"
  issued: string | null
  payments: StoredPayment[]
  jobId: string | null
  quoteId: string | null
  voidReason: string
}

export type StoredQuote = StoredDocument & {
  status: QuoteDetails["status"]
  version: number
  created: string
  validUntil: string
  deposit: number
  depositPaid: boolean
  signedBy: string
  message: string
}

/** Long and random: the link is the only key a customer has. */
export const newToken = () => randomBytes(24).toString("base64url")

const line = (
  name: string,
  price: number,
  quantity = 100,
  more: Partial<Line> = {},
): Line => ({
  id: newToken(),
  name,
  price,
  quantity,
  optional: false,
  chosen: false,
  ...more,
})

export const toPayment = (
  amount: number,
  method: StoredPayment["method"],
  date = dayFromToday(0),
  reference = "",
): StoredPayment => ({
  id: newToken(),
  amount,
  method,
  date,
  reference,
  refunded: 0,
  failed: false,
})

export const totalsOf = (document: StoredInvoice | StoredQuote) =>
  documentTotals(document.lines, {
    discount: document.discount,
    tax: document.taxRate,
    deposit: "deposit" in document ? document.deposit : 0,
  })

export const paidOn = ({ payments }: StoredInvoice) =>
  payments
    .filter(({ failed }) => !failed)
    .reduce((sum, { amount, refunded }) => sum + amount - refunded, 0)

/** Only an issued invoice can be owed. */
export const balanceOf = (invoice: StoredInvoice) =>
  invoice.state === "issued" ? totalsOf(invoice).total - paidOn(invoice) : 0

export const dueOn = ({ issued, days }: StoredInvoice) =>
  issued && addDays(issued, days)

export function invoiceStatus(invoice: StoredInvoice) {
  if (invoice.state !== "issued") return invoice.state
  if (balanceOf(invoice) <= 0) return "paid"
  if ((dueOn(invoice) ?? "") < dayFromToday(0)) return "overdue"
  return paidOn(invoice) ? "partial" : "unpaid"
}

export const openQuote: StoredQuote["status"][] = ["sent", "viewed", "changes"]

export const quoteStatus = ({ status, validUntil }: StoredQuote) =>
  openQuote.includes(status) && validUntil < dayFromToday(0)
    ? "expired"
    : status

/** The next number of a series. Drafts have none, so there are no gaps. */
export const nextNumber = (prefix: string, documents: StoredDocument[]) => {
  const last = documents.map(({ number }) => Number(number.split("-")[1]) || 0)
  return `${prefix}-${Math.max(1000, ...last) + 1}`
}

export function draftInvoice(
  { settings }: Workspace,
  input: Pick<StoredInvoice, "customerId" | "lines"> & Partial<StoredInvoice>,
): StoredInvoice {
  return {
    id: newToken(),
    number: "",
    state: "draft",
    issued: null,
    payments: [],
    jobId: null,
    quoteId: null,
    voidReason: "",
    discount: 0,
    days: settings.documents.invoiceDays,
    taxRate: settings.documents.taxRate,
    note: "",
    token: "",
    ...input,
  }
}

export function issue(
  workspace: Workspace,
  invoice: StoredInvoice,
  date = dayFromToday(0),
) {
  invoice.number = nextNumber("INV", workspace.invoices)
  invoice.state = "issued"
  invoice.issued = date
  invoice.token = newToken()
  invoice.business = { ...workspace.settings.profile }
}

/** Approving a job makes its invoice. */
export function invoiceForJob(
  workspace: Workspace,
  job: StoredJob,
  date?: string,
) {
  const service = workspace.services.find(({ id }) => id === job.serviceId)
  const invoice = draftInvoice(workspace, {
    customerId: job.customerId,
    jobId: job.id,
    days: 7,
    lines: [line(service?.name.en ?? "", job.price)],
  })
  issue(workspace, invoice, date)
  workspace.invoices.push(invoice)
  return invoice
}

const methods = ["card", "card", "cash", "card", "bank"] as const

export function addSampleBilling(workspace: Workspace) {
  const { jobs, invoices, quotes } = workspace
  const { quoteDays, taxRate } = workspace.settings.documents

  const billed = jobs.filter(
    ({ status }) => status === "closed" || status === "completed",
  )
  for (const [index, job] of billed.entries()) {
    const invoice = invoiceForJob(workspace, job, job.date)
    const { total } = totalsOf(invoice)
    const method = methods[index % methods.length] ?? "card"
    const reference = method === "card" ? "Stripe" : ""
    if (job.status === "closed") {
      invoice.payments.push(toPayment(total, method, job.date, reference))
    }
  }

  // The newest invoices show every state
  const unpaid = invoices.filter((item) => balanceOf(item) > 0)
  const [late, , , part] = unpaid
  late?.payments.push({
    ...toPayment(totalsOf(late).total, "card", dayFromToday(-2)),
    reference: "Stripe",
    failed: true,
  })
  part?.payments.push(toPayment(10_000, "cash", part.issued ?? undefined))

  const paid = invoices.filter((item) => !balanceOf(item))
  const returned = paid.at(-3)?.payments[0]
  if (returned) returned.refunded = returned.amount

  invoices.push(
    draftInvoice(workspace, {
      customerId: "4",
      lines: [
        line("AC maintenance", 12_900, 400),
        line("New filters", 3_800, 800),
      ],
      discount: 1000,
      note: "Thank you for your business.",
    }),
  )

  const samples: [
    string,
    number,
    StoredQuote["status"],
    Partial<StoredQuote>?,
  ][] = [
    ["7", -70, "approved", { signedBy: "Robert Nguyen" }],
    ["11", -52, "declined"],
    ["2", -45, "sent"],
    [
      "9",
      -33,
      "approved",
      { signedBy: "Emma Walsh", deposit: 2000, depositPaid: true },
    ],
    ["5", -20, "sent"],
    ["3", -6, "changes", { message: "Can you also include the kitchen tap?" }],
    ["8", -5, "approved", { signedBy: "Dr. Harper", deposit: 3000 }],
    ["6", -3, "viewed", { deposit: 2500 }],
    ["4", -2, "sent", { discount: 500 }],
    ["10", 0, "draft"],
  ]
  for (const [index, [customerId, day, status, more]] of samples.entries()) {
    const created = dayFromToday(day)
    quotes.push({
      id: newToken(),
      number: nextNumber("Q", quotes),
      customerId,
      status,
      version: 1,
      created,
      validUntil: addDays(created, quoteDays),
      days: quoteDays,
      taxRate,
      discount: 0,
      deposit: 0,
      depositPaid: false,
      signedBy: "",
      message: "",
      note: "Includes parts, work and removal of the old unit.",
      token: status === "draft" ? "" : newToken(),
      lines: [
        line("Water heater, 50 gallons", 84_000 + index * 1_500),
        line("Installation", 11_000, 400),
        line("Five-year service plan", 24_900, 100, { optional: true }),
      ],
      ...more,
    })
  }
}

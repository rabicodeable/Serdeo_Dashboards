import {
  documentInput,
  manualPaymentInput,
  refundInput,
  type DocumentInput,
  type DocumentKind,
} from "@serdeo/contracts/billing"
import { reasonInput } from "@serdeo/contracts/job"
import { Hono, type Context } from "hono"

import {
  balanceOf,
  draftInvoice,
  issue,
  newToken,
  nextNumber,
  openQuote,
  paidOn,
  quoteStatus,
  toPayment,
  totalsOf,
  type StoredInvoice,
  type StoredQuote,
} from "../data/billing"
import {
  toInvoice,
  toInvoiceDetails,
  toPayments,
  toQuote,
  toQuoteDetails,
} from "../data/billing-view"
import { addDays, dayFromToday } from "../data/dates"
import { currency } from "../data/workspace"
import { allow, body, Problem, type Env } from "../http"
import { answerList } from "../list"
import { closePaidJob } from "./customer-link"

const workspaceOf = (c: Context<Env>) => c.get("session").workspace

function read<T extends { id: string }>(c: Context<Env>, rows: T[]) {
  const found = rows.find(({ id }) => id === c.req.param("id"))
  if (!found) throw new Problem("not-found")
  return found
}

const readQuote = (c: Context<Env>) => read(c, workspaceOf(c).quotes)
const readInvoice = (c: Context<Env>) => read(c, workspaceOf(c).invoices)

const answer = (
  c: Context<Env>,
  kind: DocumentKind,
  document?: { id: string },
) => c.json({ kind, id: document?.id ?? "" })

const check = (allowed: boolean) => {
  if (!allowed) throw new Problem("conflict")
}

const toLines = (lines: DocumentInput["lines"]) =>
  lines.map((line) => ({ ...line, id: newToken(), chosen: false }))

const copyLines = ({ lines }: StoredInvoice | StoredQuote) =>
  lines
    .filter(({ optional, chosen }) => !optional || chosen)
    .map((line) => ({
      ...line,
      id: newToken(),
      optional: false,
      chosen: false,
    }))

const summary = <T>(rows: T[], amount: (row: T) => number) => ({
  amount: rows.reduce((sum, row) => sum + amount(row), 0),
  count: rows.length,
})

export const billingRoutes = new Hono<Env>()
  .get("/billing/settings", allow("invoice.view"), (c) =>
    c.json({ currency, ...workspaceOf(c).settings.documents }),
  )

  .get("/quotes", allow("quote.view"), (c) => {
    const workspace = workspaceOf(c)
    return answerList(
      c,
      workspace.quotes.map((quote) => toQuote(workspace, quote)),
      {
        views: {
          all: () => true,
          open: ({ status }) => openQuote.includes(status),
          approved: ({ status }) => status === "approved",
          draft: ({ status }) => status === "draft",
        },
        search: ({ number, customer }) => [number, customer.name],
        sorts: {
          number: ({ number }) => number,
          customer: ({ customer }) => customer.name,
          created: ({ created }) => created,
          total: ({ total }) => total,
        },
        filters: { status: ({ status }) => status },
      },
    )
  })
  .get("/quotes/summary", allow("quote.view"), (c) => {
    const workspace = workspaceOf(c)
    const quotes = workspace.quotes.map((quote) => toQuote(workspace, quote))
    const of = (...statuses: string[]) =>
      summary(
        quotes.filter(({ status }) => statuses.includes(status)),
        ({ total }) => total,
      )
    return c.json({
      currency,
      figures: {
        waiting: of("sent", "viewed"),
        changes: of("changes"),
        approved: of("approved"),
        expired: of("expired"),
      },
    })
  })
  .post("/quotes", allow("quote.manage"), async (c) => {
    const { quotes } = workspaceOf(c)
    const { lines, ...input } = await body(c, documentInput)
    const { documents } = workspaceOf(c).settings
    const quote: StoredQuote = {
      ...input,
      taxRate: documents.taxRate,
      id: newToken(),
      number: nextNumber("Q", quotes),
      lines: toLines(lines),
      status: "draft",
      version: 1,
      created: dayFromToday(0),
      validUntil: dayFromToday(input.days),
      depositPaid: false,
      signedBy: "",
      message: "",
      token: "",
    }
    quotes.push(quote)
    return answer(c, "quotes", quote)
  })
  .get("/quotes/:id", allow("quote.view"), (c) =>
    c.json(toQuoteDetails(workspaceOf(c), readQuote(c))),
  )
  .patch("/quotes/:id", allow("quote.manage"), async (c) => {
    const quote = readQuote(c)
    const { lines, ...input } = await body(c, documentInput)
    check(quote.status !== "approved")
    // A new version gets a new link, so the old price can no longer be approved
    if (quote.status !== "draft") quote.version += 1
    Object.assign(quote, input, {
      lines: toLines(lines),
      status: "draft",
      validUntil: dayFromToday(input.days),
      message: "",
      token: "",
      taxRate: workspaceOf(c).settings.documents.taxRate,
      business: undefined,
    })
    return answer(c, "quotes", quote)
  })
  .delete("/quotes/:id", allow("quote.manage"), (c) => {
    const quote = readQuote(c)
    check(quote.status === "draft" && quote.version === 1)
    const { quotes } = workspaceOf(c)
    quotes.splice(quotes.indexOf(quote), 1)
    return answer(c, "quotes")
  })
  .post("/quotes/:id/send", allow("quote.manage"), (c) => {
    const quote = readQuote(c)
    check(quote.status === "draft")
    quote.status = "sent"
    quote.business = { ...workspaceOf(c).settings.profile }
    quote.token = newToken()
    return answer(c, "quotes", quote)
  })
  .post("/quotes/:id/resend", allow("quote.manage"), (c) => {
    const quote = readQuote(c)
    check(openQuote.includes(quoteStatus(quote)))
    return answer(c, "quotes", quote)
  })
  .post("/quotes/:id/approve", allow("quote.manage"), async (c) => {
    const quote = readQuote(c)
    const { reason } = await body(c, reasonInput)
    check(openQuote.includes(quoteStatus(quote)))
    quote.status = "approved"
    quote.signedBy = reason
    return answer(c, "quotes", quote)
  })
  .post("/quotes/:id/decline", allow("quote.manage"), (c) => {
    const quote = readQuote(c)
    check(openQuote.includes(quoteStatus(quote)))
    quote.status = "declined"
    return answer(c, "quotes", quote)
  })
  .post("/quotes/:id/deposit", allow("payment.record"), (c) => {
    const quote = readQuote(c)
    check(quote.status === "approved" && !quote.depositPaid)
    quote.depositPaid = true
    return answer(c, "quotes", quote)
  })
  .post("/quotes/:id/copy", allow("quote.manage"), (c) => {
    const { quotes } = workspaceOf(c)
    const quote = readQuote(c)
    const copy: StoredQuote = {
      ...quote,
      business: undefined,
      id: newToken(),
      number: nextNumber("Q", quotes),
      lines: quote.lines.map((line) => ({
        ...line,
        id: newToken(),
        chosen: false,
      })),
      status: "draft",
      version: 1,
      created: dayFromToday(0),
      validUntil: dayFromToday(quote.days),
      depositPaid: false,
      signedBy: "",
      message: "",
      token: "",
    }
    quotes.push(copy)
    return answer(c, "quotes", copy)
  })
  .post("/quotes/:id/invoice", allow("invoice.manage"), (c) => {
    const workspace = workspaceOf(c)
    const quote = readQuote(c)
    const { invoice } = toQuoteDetails(workspace, quote)
    check(quote.status === "approved" && !invoice)
    const draft = draftInvoice(workspace, {
      customerId: quote.customerId,
      taxRate: quote.taxRate,
      quoteId: quote.id,
      lines: copyLines(quote),
      discount: quote.discount,
      days: workspace.settings.documents.invoiceDays,
      note: quote.note,
    })
    if (quote.depositPaid) {
      const { deposit } = totalsOf(quote)
      draft.payments.push(toPayment(deposit, "card", undefined, quote.number))
    }
    workspace.invoices.push(draft)
    return answer(c, "invoices", draft)
  })

  .get("/invoices", allow("invoice.view"), (c) => {
    const workspace = workspaceOf(c)
    return answerList(
      c,
      workspace.invoices.map((invoice) => toInvoice(workspace, invoice)),
      {
        views: {
          all: () => true,
          unpaid: ({ balance }) => balance > 0,
          overdue: ({ status }) => status === "overdue",
          draft: ({ status }) => status === "draft",
        },
        search: ({ number, customer }) => [number, customer.name],
        sorts: {
          // Drafts have no number yet and stay on top
          number: ({ number }) => Number(number.split("-")[1] ?? 1e9),
          customer: ({ customer }) => customer.name,
          due: ({ due }) => due ?? "",
          total: ({ total }) => total,
          balance: ({ balance }) => balance,
        },
        filters: { status: ({ status }) => status },
      },
    )
  })
  .get("/invoices/summary", allow("invoice.view"), (c) => {
    const workspace = workspaceOf(c)
    const invoices = workspace.invoices.map((i) => toInvoice(workspace, i))
    const of = (test: (invoice: (typeof invoices)[number]) => boolean) =>
      invoices.filter(test)
    return c.json({
      currency,
      figures: {
        unpaid: summary(
          of(({ balance }) => balance > 0),
          ({ balance }) => balance,
        ),
        overdue: summary(
          of(({ status }) => status === "overdue"),
          ({ balance }) => balance,
        ),
        issued: summary(
          of(({ issued }) => (issued ?? "") > dayFromToday(-30)),
          ({ total }) => total,
        ),
        draft: summary(
          of(({ status }) => status === "draft"),
          ({ total }) => total,
        ),
      },
    })
  })
  .post("/invoices", allow("invoice.manage"), async (c) => {
    const { lines, customerId, discount, days, note } = await body(
      c,
      documentInput,
    )
    const draft = draftInvoice(workspaceOf(c), {
      customerId,
      discount,
      days,
      note,
      lines: toLines(lines),
    })
    workspaceOf(c).invoices.push(draft)
    return answer(c, "invoices", draft)
  })
  .get("/invoices/:id", allow("invoice.view"), (c) =>
    c.json(toInvoiceDetails(workspaceOf(c), readInvoice(c))),
  )
  .patch("/invoices/:id", allow("invoice.manage"), async (c) => {
    const invoice = readInvoice(c)
    const input = await body(c, documentInput)
    check(invoice.state === "draft")
    const { customerId, discount, days, note, lines } = input
    Object.assign(invoice, {
      customerId,
      discount,
      days,
      note,
      lines: toLines(lines),
      taxRate: workspaceOf(c).settings.documents.taxRate,
    })
    return answer(c, "invoices", invoice)
  })
  .delete("/invoices/:id", allow("invoice.manage"), (c) => {
    const invoice = readInvoice(c)
    check(invoice.state === "draft")
    const { invoices } = workspaceOf(c)
    invoices.splice(invoices.indexOf(invoice), 1)
    return answer(c, "invoices")
  })
  .post("/invoices/:id/issue", allow("invoice.issue"), (c) => {
    const invoice = readInvoice(c)
    check(invoice.state === "draft")
    issue(workspaceOf(c), invoice)
    return answer(c, "invoices", invoice)
  })
  .post("/invoices/:id/remind", allow("invoice.manage"), (c) => {
    const invoice = readInvoice(c)
    check(balanceOf(invoice) > 0)
    return answer(c, "invoices", invoice)
  })
  .post("/invoices/:id/payments", allow("payment.record"), async (c) => {
    const workspace = workspaceOf(c)
    const invoice = readInvoice(c)
    const input = await body(c, manualPaymentInput)
    if (input.date > dayFromToday(0)) throw new Problem("invalid")
    const balance = balanceOf(invoice)
    check(balance > 0)
    if (input.amount > balance) throw new Problem("amount-too-high")
    invoice.payments.push(
      toPayment(input.amount, input.method, input.date, input.reference),
    )
    closePaidJob(workspace, invoice)
    return answer(c, "invoices", invoice)
  })
  .post("/invoices/:id/refund", allow("payment.refund"), async (c) => {
    const invoice = readInvoice(c)
    const input = await body(c, refundInput)
    const paid = invoice.payments.find(
      ({ id, failed }) => id === input.paymentId && !failed,
    )
    if (!paid) throw new Problem("not-found")
    if (input.amount > paid.amount - paid.refunded) {
      throw new Problem("amount-too-high")
    }
    paid.refunded += input.amount
    return answer(c, "invoices", invoice)
  })
  .post("/invoices/:id/void", allow("invoice.issue"), async (c) => {
    const invoice = readInvoice(c)
    const { reason } = await body(c, reasonInput)
    check(invoice.state === "issued")
    if (paidOn(invoice) > 0) throw new Problem("has-payments")
    invoice.state = "void"
    invoice.voidReason = reason
    return answer(c, "invoices", invoice)
  })
  .post("/invoices/:id/correct", allow("invoice.manage"), (c) => {
    const invoice = readInvoice(c)
    check(invoice.state === "void")
    const { customerId, jobId, quoteId, discount, days, note } = invoice
    const draft = draftInvoice(workspaceOf(c), {
      customerId,
      taxRate: invoice.taxRate,
      jobId,
      quoteId,
      discount,
      days,
      note,
      lines: copyLines(invoice),
    })
    workspaceOf(c).invoices.push(draft)
    return answer(c, "invoices", draft)
  })

  .get("/payments", allow("payment.view"), (c) =>
    answerList(c, toPayments(workspaceOf(c)), {
      views: {
        all: () => true,
        received: ({ status }) => status === "received",
        refunded: ({ status }) => status === "refunded",
        failed: ({ status }) => status === "failed",
      },
      search: ({ customer, invoice, reference }) => [
        customer.name,
        invoice.number,
        reference,
      ],
      sorts: {
        date: ({ date, invoice }) => `${date} ${invoice.number}`,
        customer: ({ customer }) => customer.name,
        amount: ({ amount }) => amount,
      },
      filters: { method: ({ method }) => method },
    }),
  )
  .get("/payments/summary", allow("payment.view"), (c) => {
    const recent = toPayments(workspaceOf(c)).filter(
      ({ date }) => date > addDays(dayFromToday(0), -30),
    )
    const good = recent.filter(({ status }) => status !== "failed")
    const net = ({ amount, refunded }: (typeof recent)[number]) =>
      amount - refunded
    return c.json({
      currency,
      figures: {
        received: summary(good, net),
        card: summary(
          good.filter(({ method }) => method === "card"),
          net,
        ),
        manual: summary(
          good.filter(({ method }) => method !== "card"),
          net,
        ),
        failed: summary(
          recent.filter(({ status }) => status === "failed"),
          ({ amount }) => amount,
        ),
      },
    })
  })

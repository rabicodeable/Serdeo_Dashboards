import { customerDocument, quoteAnswer } from "@serdeo/contracts/billing"
import { Hono, type Context } from "hono"
import { randomUUID } from "node:crypto"

import {
  balanceOf,
  openQuote,
  quoteStatus,
  toPayment,
  totalsOf,
  type StoredInvoice,
  type StoredQuote,
} from "../data/billing"
import { toInvoiceDetails, toQuoteDetails } from "../data/billing-view"
import { type Workspace } from "../data/workspace"
import { body, Problem, type Env } from "../http"
import { allWorkspaces } from "../sessions"

type Found =
  | { workspace: Workspace; quote: StoredQuote; invoice?: undefined }
  | { workspace: Workspace; invoice: StoredInvoice; quote?: undefined }

/** The long code in the link is the only key. An old or wrong one finds nothing. */
function find(c: Context<Env>): Found {
  const token = c.req.param("token")
  if (token) {
    for (const workspace of allWorkspaces()) {
      const quote = workspace.quotes.find((item) => item.token === token)
      if (quote) return { workspace, quote }
      const invoice = workspace.invoices.find((item) => item.token === token)
      if (invoice) return { workspace, invoice }
    }
  }
  throw new Problem("not-found")
}

/** What has to be paid through this link now. */
const toPay = ({ quote, invoice }: Found) => {
  if (invoice) return balanceOf(invoice)
  return quote.status === "approved" && !quote.depositPaid
    ? totalsOf(quote).deposit
    : 0
}

/** A job is finished when its invoice is fully paid. */
export function closePaidJob(workspace: Workspace, invoice: StoredInvoice) {
  const job = workspace.jobs.find(({ id }) => id === invoice.jobId)
  if (job?.status !== "completed" || balanceOf(invoice) > 0) return
  job.status = "closed"
  job.events.push({
    id: randomUUID(),
    type: "paid",
    by: "",
    at: new Date().toISOString(),
  })
}

const answer = (c: Context<Env>, { workspace, quote, invoice }: Found) =>
  c.json(
    // The contract removes what only the business may see
    customerDocument.parse(
      invoice
        ? { kind: "invoice", ...toInvoiceDetails(workspace, invoice) }
        : { kind: "quote", ...toQuoteDetails(workspace, quote) },
    ),
  )

/** The pages behind a link on WhatsApp. No sign-in. */
export const customerLinkRoutes = new Hono<Env>()
  .get("/documents/:token", (c) => {
    const found = find(c)
    if (found.quote?.status === "sent") found.quote.status = "viewed"
    return answer(c, found)
  })
  .post("/documents/:token/answer", async (c) => {
    const found = find(c)
    const input = await body(c, quoteAnswer)
    const { quote } = found
    if (!quote || !openQuote.includes(quoteStatus(quote))) {
      throw new Problem("conflict")
    }
    if (input.answer === "approve") {
      quote.status = "approved"
      quote.signedBy = input.name
      for (const line of quote.lines) {
        line.chosen = line.optional && input.chosen.includes(line.id)
      }
    } else if (input.answer === "changes") {
      quote.status = "changes"
      quote.message = input.message
    } else {
      quote.status = "declined"
    }
    return answer(c, found)
  })
  .post("/documents/:token/checkout", (c) => {
    const found = find(c)
    if (toPay(found) <= 0) throw new Problem("conflict")
    if (!found.workspace.settings.connections.card) {
      throw new Problem("payments-off")
    }
    return c.json({ url: `/api/public/checkout/${c.req.param("token")}` })
  })

  // Stands in for the payment page of Stripe or Tap. It is not part of the app
  .get("/checkout/:token", (c) => {
    const due = toPay(find(c))
    return c.html(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sample payment page</title>
<style>body{font:16px system-ui;display:grid;place-content:center;min-height:100vh;margin:0;background:#f6f8f8;text-align:center;padding:1rem}
form{display:grid;gap:.75rem;background:#fff;padding:2rem;border-radius:1rem;max-width:22rem}button{font:inherit;padding:.8rem;border-radius:.6rem;border:1px solid #ccd5d5;background:#fff;cursor:pointer}
button[value=paid]{background:#0f766e;color:#fff;border:0}p{margin:0;color:#46555e}h1{font-size:1.25rem;margin:0}</style>
<form method="post"><h1>Sample payment page</h1>
<p>Stripe or Tap shows its own page here. No real money moves.</p><p><strong>${(due / 100).toFixed(2)} USD</strong></p>
<button name="result" value="paid">Pay now</button><button name="result" value="failed">Try a declined card</button></form></html>`)
  })
  .post("/checkout/:token", async (c) => {
    const found = find(c)
    const { workspace, quote, invoice } = found
    const { result } = await c.req.parseBody()
    const due = toPay(found)
    const paid = result === "paid" && due > 0

    if (invoice && due > 0) {
      invoice.payments.push({
        ...toPayment(due, "card", undefined, "Stripe"),
        failed: !paid,
      })
      if (paid) closePaidJob(workspace, invoice)
    }
    if (quote && paid) quote.depositPaid = true

    const token = c.req.param("token")
    return c.redirect(`/p/${token}?payment=${paid ? "done" : "failed"}`, 303)
  })

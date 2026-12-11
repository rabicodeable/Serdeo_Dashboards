import {
  customerInput,
  importInput,
  importRows,
  type ImportRow,
} from "@serdeo/contracts/customer"
import { note, optionalEmail, phone, text } from "@serdeo/contracts/fields"
import { type markets } from "@serdeo/contracts/setup"
import { Hono, type Context } from "hono"
import { randomUUID } from "node:crypto"

import { toCustomer } from "../data/customer-view"
import { dayFromToday } from "../data/dates"
import { toJob } from "../data/job-view"
import { allow, body, Problem, type Env } from "../http"
import { answerList } from "../list"

const read = (c: Context<Env>) => {
  const customer = c
    .get("session")
    .workspace.customers.find(({ id }) => id === c.req.param("id"))
  if (!customer) throw new Problem("not-found")
  return customer
}

const digits = (phone: string) => phone.replace(/\D/g, "")

/** One person, one record: the phone number is how WhatsApp finds them again. */
const checkPhone = (c: Context<Env>, phone: string, ownId?: string) => {
  const taken = c
    .get("session")
    .workspace.customers.some(
      (other) => other.id !== ownId && digits(other.phone) === digits(phone),
    )
  if (taken) throw new Problem("phone-taken")
}

const dialCodes: Record<keyof typeof markets, string> = {
  US: "1",
  CA: "1",
  GB: "44",
  AU: "61",
  SA: "966",
  AE: "971",
  KW: "965",
  QA: "974",
  BH: "973",
  OM: "968",
}

/** A number without a country code gets the one of the business: 0501234567 in Kuwait is +965501234567. */
const fullPhone = (value: string, country: keyof typeof markets) => {
  const plain = value.replace(/[\s().-]/g, "")
  if (plain.startsWith("+")) return plain
  if (plain.startsWith("00")) return `+${plain.slice(2)}`
  return plain && `+${dialCodes[country]}${plain.replace(/^0+/, "")}`
}

/** Checks every row the way the API would save it. Nothing is trusted from the first check. */
function checkRows(c: Context<Env>, rows: ImportRow[]) {
  const { workspace } = c.get("session")
  const known = new Map(
    workspace.customers.map((customer) => [digits(customer.phone), customer]),
  )
  const seen = new Set<string>()
  return rows.map((row, index) => {
    const name = text(80).safeParse(row.name)
    const number = phone.safeParse(
      fullPhone(row.phone, workspace.setup.business.country),
    )
    const email = optionalEmail.safeParse(row.email)
    const address = note(200).safeParse(row.address)
    const key = number.success ? digits(number.data) : ""
    const problem = !name.success
      ? "name"
      : !number.success
        ? "phone"
        : !email.success
          ? "email"
          : seen.has(key)
            ? "repeated"
            : undefined
    seen.add(key)
    return {
      line: index + 1,
      name: name.data ?? row.name,
      phone: number.data ?? row.phone,
      email: email.data ?? row.email,
      address: address.data ?? "",
      existing: problem ? undefined : known.get(key),
      problem,
    } as const
  })
}

export const customerRoutes = new Hono<Env>()
  .get("/", allow("customer.view"), (c) => {
    const { workspace } = c.get("session")
    return answerList(
      c,
      workspace.customers.map((customer) => toCustomer(workspace, customer)),
      {
        views: {
          all: () => true,
          new: ({ created }) => created > dayFromToday(-30),
          owing: ({ owed }) => owed > 0,
        },
        search: ({ name, phone, email, address }) => [
          name,
          phone,
          digits(phone),
          email,
          address,
        ],
        sorts: {
          name: ({ name }) => name,
          created: ({ created }) => created,
          jobs: ({ jobs }) => jobs,
          paid: ({ paid }) => paid,
        },
        filters: { source: ({ source }) => source },
      },
    )
  })
  .get("/options", allow("job.view"), (c) =>
    c.json(c.get("session").workspace.customers),
  )
  .post("/", allow("customer.manage"), async (c) => {
    const { workspace } = c.get("session")
    const input = await body(c, customerInput)
    checkPhone(c, input.phone)
    const customer = {
      ...input,
      id: randomUUID(),
      source: "manual" as const,
      created: dayFromToday(0),
    }
    workspace.customers.push(customer)
    return c.json(toCustomer(workspace, customer), 201)
  })
  .post("/import/check", allow("customer.manage"), async (c) => {
    const rows = checkRows(c, await body(c, importRows))
    return c.json(
      rows.map(({ existing, address: _, ...row }) => ({
        ...row,
        result: row.problem ? "error" : existing ? "exists" : "new",
      })),
    )
  })
  .post("/import", allow("customer.manage"), async (c) => {
    const { workspace } = c.get("session")
    const input = await body(c, importInput)
    const result = { added: 0, updated: 0, skipped: 0 }
    for (const { existing, problem, line: _, ...row } of checkRows(
      c,
      input.rows,
    )) {
      if (problem || (existing && input.existing === "skip")) {
        result.skipped++
      } else if (existing) {
        // Only fills in what the file has. An empty cell never wipes out what is saved
        existing.name = row.name
        existing.email = row.email || existing.email
        existing.address = row.address || existing.address
        result.updated++
      } else {
        workspace.customers.push({
          ...row,
          id: randomUUID(),
          notes: "",
          // Nobody agreed to marketing by being in a spreadsheet
          marketing: false,
          source: "import",
          created: dayFromToday(0),
        })
        result.added++
      }
    }
    return c.json(result)
  })
  .get("/:id", allow("customer.view"), (c) => {
    const { workspace } = c.get("session")
    const customer = read(c)
    return c.json({
      ...toCustomer(workspace, customer),
      history: workspace.jobs
        .filter(({ customerId }) => customerId === customer.id)
        .sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start)
        .slice(0, 20)
        .map((job) => toJob(workspace, job)),
    })
  })
  .patch("/:id", allow("customer.manage"), async (c) => {
    const { workspace } = c.get("session")
    const customer = read(c)
    const input = await body(c, customerInput)
    checkPhone(c, input.phone, customer.id)
    Object.assign(customer, input)
    return c.json(toCustomer(workspace, customer))
  })

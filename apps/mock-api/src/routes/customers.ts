import { customerInput } from "@serdeo/contracts/customer"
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

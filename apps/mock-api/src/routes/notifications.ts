import { can, type Permission } from "@serdeo/access/permissions"
import { readInput } from "@serdeo/contracts/notification"
import { type SearchResult } from "@serdeo/contracts/search"
import { Hono, type Context } from "hono"

import {
  businessNotifications,
  platformNotifications,
} from "../data/notifications"
import { allow, body, type Env } from "../http"

/** Made on first use and kept with the sign-in, so "read" stays read. */
const listOf = (c: Context<Env>) => {
  const session = c.get("session")
  session.notifications ??= session.business
    ? businessNotifications(session.workspace)
    : platformNotifications(session.platform, session.operations)
  return session.notifications
}

const matches = (query: string, ...values: string[]) => {
  const digits = query.replace(/\D/g, "")
  return values.some(
    (value) =>
      value.toLowerCase().includes(query) ||
      (digits.length > 2 && value.replace(/\D/g, "").includes(digits)),
  )
}

export const notificationRoutes = new Hono<Env>()
  .get("/notifications", allow(), (c) => {
    const { business, workspace } = c.get("session")
    const items = listOf(c)
    return c.json({
      items,
      unread: items.filter(({ read }) => !read).length,
      counts: business
        ? {
            inbox: workspace.chats.filter(({ unread }) => unread > 0).length,
            leads: workspace.leads.filter(({ status }) => status === "new")
              .length,
          }
        : { inbox: 0, leads: 0 },
    })
  })
  .post("/notifications/read", allow(), async (c) => {
    const { ids } = await body(c, readInput)
    for (const item of listOf(c)) {
      if (!ids || ids.includes(item.id)) item.read = true
    }
    return c.json({})
  })
  /** Five of each kind the person may see. Names, phone numbers, emails and document numbers. */
  .get("/search", allow(), (c) => {
    const session = c.get("session")
    const { workspace, platform, operations } = session
    const query = (c.req.query("q") ?? "").trim().toLowerCase().slice(0, 80)
    if (query.length < 2) return c.json([])

    const customer = (id: string) =>
      workspace.customers.find((one) => one.id === id)
    const kinds: [Permission, () => SearchResult[]][] = session.business
      ? [
          [
            "customer.view",
            () =>
              workspace.customers
                .filter(({ name, phone, email }) =>
                  matches(query, name, phone, email),
                )
                .map(({ id, name, phone }) => ({
                  kind: "customer",
                  id,
                  title: name,
                  detail: phone,
                })),
          ],
          [
            "job.view",
            () =>
              workspace.jobs
                .filter(({ number, customerId }) =>
                  matches(query, number, customer(customerId)?.name ?? ""),
                )
                .map(({ id, number, customerId }) => ({
                  kind: "job",
                  id,
                  title: number,
                  detail: customer(customerId)?.name ?? "",
                })),
          ],
          ...(["quote", "invoice"] as const).map(
            (kind): [Permission, () => SearchResult[]] => [
              `${kind}.view`,
              () =>
                (kind === "quote" ? workspace.quotes : workspace.invoices)
                  .filter(({ number, customerId }) =>
                    matches(query, number, customer(customerId)?.name ?? ""),
                  )
                  .map(({ id, number, customerId }) => ({
                    kind,
                    id,
                    title: number || "—",
                    detail: customer(customerId)?.name ?? "",
                  })),
            ],
          ),
          [
            "lead.view",
            () =>
              workspace.leads
                .filter(({ name, phone }) => matches(query, name, phone))
                .map(({ id, name, phone }) => ({
                  kind: "lead",
                  id,
                  title: name,
                  detail: phone,
                })),
          ],
        ]
      : [
          [
            "platform.business.view",
            () =>
              platform.businesses
                .filter(({ name, owner }) =>
                  matches(query, name.en, name.ar, owner),
                )
                .map(({ id, name, owner }) => ({
                  kind: "business",
                  id,
                  title: name.en,
                  detail: owner,
                })),
          ],
          [
            "platform.support.view",
            () =>
              operations.tickets
                .filter(({ number, subject, business }) =>
                  matches(query, number, subject, business.name),
                )
                .map(({ id, number, subject }) => ({
                  kind: "ticket",
                  id,
                  title: subject,
                  detail: number,
                })),
          ],
        ]

    return c.json(
      kinds.flatMap(([permission, find]) =>
        can(session, permission) ? find().slice(0, 5) : [],
      ),
    )
  })

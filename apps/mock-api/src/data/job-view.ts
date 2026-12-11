import { type Job, type JobDetails } from "@serdeo/contracts/job"
import { taxOn } from "@serdeo/domain/tax"

import { Problem } from "../http"
import { currency, type StoredJob, type Workspace } from "./workspace"

const stageOf = ({ status, visit }: StoredJob): JobDetails["stage"] => {
  if (status === "closed") return "paid"
  if (status === "completed") return "link-sent"
  if (status === "review") return "check"
  if (visit === "working") return "working"
  return visit === "on-the-way" ? "on-the-way" : "booked"
}

const find = <T extends { id: string }>(rows: T[], id: string) => {
  const row = rows.find((item) => item.id === id)
  if (!row) throw new Problem("not-found")
  return row
}

export function toJob(workspace: Workspace, stored: StoredJob): Job {
  const service = find(workspace.services, stored.serviceId)
  const customer = find(workspace.customers, stored.customerId)
  const technician =
    stored.technicianId && find(workspace.technicians, stored.technicianId)
  const { id, number, status, urgent, date, start, duration, price } = stored

  return {
    id,
    number,
    status,
    urgent,
    date,
    start,
    duration,
    price,
    currency,
    service: { id: service.id, name: service.name },
    customer: { id: customer.id, name: customer.name },
    technician: technician
      ? { id: technician.id, name: technician.name }
      : null,
  }
}

export function toJobDetails(
  workspace: Workspace,
  stored: StoredJob,
): JobDetails {
  const { id, name, phone } = find(workspace.customers, stored.customerId)
  const tax = taxOn(stored.price, workspace.settings.documents.taxRate)
  const invoice = workspace.invoices.find(
    ({ jobId, state }) => jobId === stored.id && state === "issued",
  )
  const { address, notes, source, technicianNote, checklist, photos } = stored

  return {
    ...toJob(workspace, stored),
    address,
    notes,
    source,
    technicianNote,
    checklist,
    photos,
    stage: stageOf(stored),
    customer: { id, name, phone },
    tax,
    total: stored.price + tax,
    invoice: invoice ? { id: invoice.id, number: invoice.number } : null,
    events: stored.events.toReversed(),
  }
}

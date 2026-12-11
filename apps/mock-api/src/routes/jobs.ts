import {
  newJobInput,
  reasonInput,
  type Job,
  type JobStatus,
} from "@serdeo/contracts/job"
import { findSlots } from "@serdeo/domain/availability"
import { Hono, type Context } from "hono"
import { randomUUID } from "node:crypto"

import { toJob, toJobDetails } from "../data/job-view"
import { type StoredJob } from "../data/workspace"
import { answerList } from "../list"
import { allow, body, Problem, type Env } from "../http"

type JobContext = Context<Env, "/:id/*">

const readJob = (c: Context<Env>) => {
  const job = c
    .get("session")
    .workspace.jobs.find(({ id }) => id === c.req.param("id"))
  if (!job) throw new Problem("not-found")
  return job
}

const record = (
  c: Context<Env>,
  job: StoredJob,
  type: StoredJob["events"][number]["type"],
  reason?: string,
) =>
  job.events.push({
    id: randomUUID(),
    type,
    by: c.get("session").account.name,
    at: new Date().toISOString(),
    ...(reason && { reason }),
  })

const answer = (c: Context<Env>, job: StoredJob) =>
  c.json(toJobDetails(c.get("session").workspace, job))

/** An action works only from some statuses. Two open tabs cannot approve twice. */
const requireStatus = (job: StoredJob, ...allowed: JobStatus[]) => {
  if (!allowed.includes(job.status)) throw new Problem("conflict")
}

const inStatus =
  (...statuses: JobStatus[]) =>
  (job: Job) =>
    statuses.includes(job.status)

export const jobRoutes = new Hono<Env>()
  .get("/", allow("job.view"), (c) => {
    const { workspace } = c.get("session")
    return answerList(
      c,
      workspace.jobs.map((job) => toJob(workspace, job)),
      {
        views: {
          all: () => true,
          check: inStatus("review"),
          open: inStatus(
            "awaiting",
            "confirmed",
            "scheduled",
            "progress",
            "hold",
          ),
          unpaid: inStatus("completed"),
        },
        search: (job) => [
          job.number,
          job.customer.name,
          job.technician?.name,
          job.service.name.en,
          job.service.name.ar,
        ],
        sorts: {
          date: (job) => `${job.date} ${String(job.start).padStart(4, "0")}`,
          number: (job) => Number(job.id),
          customer: (job) => job.customer.name,
          amount: (job) => job.price,
        },
        filters: {
          status: (job) => job.status,
          technician: (job) => job.technician?.id ?? "",
        },
      },
    )
  })
  .post("/", allow("job.manage"), async (c) => {
    const { workspace } = c.get("session")
    const input = await body(c, newJobInput)
    const service = workspace.services.find((s) => s.id === input.serviceId)
    const customer = workspace.customers.find((p) => p.id === input.customerId)
    if (!service || !customer) throw new Problem("not-found")

    // Checked again here: the time may be gone since the form was opened
    const slot = findSlots(
      workspace.calendar(),
      service,
      input.date,
      workspace.earliest(input.date),
    ).find(({ start }) => start === input.start)
    const technicianId = input.technicianId || slot?.technicianIds[0]
    if (!slot || !technicianId || !slot.technicianIds.includes(technicianId)) {
      throw new Problem("time-taken")
    }

    const number =
      Math.max(0, ...workspace.jobs.map(({ id }) => Number(id))) + 1
    const job: StoredJob = {
      id: String(number),
      number: `J-${String(number).padStart(4, "0")}`,
      status: "scheduled",
      urgent: false,
      date: input.date,
      start: input.start,
      duration: service.duration,
      price: service.price,
      address: customer.address,
      notes: input.notes,
      source: "manual",
      technicianNote: "",
      checklist: [],
      photos: [],
      events: [],
      visit: "waiting",
      serviceId: service.id,
      customerId: customer.id,
      technicianId,
    }
    record(c, job, "created")
    workspace.jobs.push(job)
    return c.json(toJobDetails(workspace, job), 201)
  })
  .get("/:id", allow("job.view"), (c) => answer(c, readJob(c)))
  .post("/:id/approve", allow("job.approve"), (c: JobContext) => {
    const job = readJob(c)
    requireStatus(job, "review")
    job.status = "completed"
    record(c, job, "link-sent")
    return answer(c, job)
  })
  .post("/:id/send-back", allow("job.approve"), async (c: JobContext) => {
    const job = readJob(c)
    const { reason } = await body(c, reasonInput)
    requireStatus(job, "review")
    job.status = "progress"
    job.visit = "working"
    record(c, job, "sent-back", reason)
    return answer(c, job)
  })
  .post("/:id/remind", allow("job.approve"), (c: JobContext) => {
    const job = readJob(c)
    requireStatus(job, "completed")
    record(c, job, "reminder-sent")
    return answer(c, job)
  })
  .post("/:id/cancel", allow("job.manage"), async (c: JobContext) => {
    const job = readJob(c)
    const { reason } = await body(c, reasonInput)
    requireStatus(job, "awaiting", "confirmed", "scheduled", "hold", "progress")
    job.status = "cancelled"
    record(c, job, "cancelled", reason)
    return answer(c, job)
  })

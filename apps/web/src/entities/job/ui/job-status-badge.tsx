"use client"

import { type JobStatus } from "@serdeo/contracts/job"
import { useTranslations } from "next-intl"

import {
  StatusBadge,
  toneColours,
  type Tone,
} from "@serdeo/ui/patterns/status-badge"

const tones: Record<JobStatus, Tone> = {
  awaiting: "amber",
  confirmed: "blue",
  scheduled: "blue",
  progress: "violet",
  review: "amber",
  completed: "amber",
  closed: "green",
  hold: "neutral",
  cancelled: "red",
}

/** The same colours for a block in the calendar. */
export const jobTone = (status: JobStatus) => toneColours[tones[status]]

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const t = useTranslations("jobs.status")
  return <StatusBadge tone={tones[status]}>{t(status)}</StatusBadge>
}

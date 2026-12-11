"use client"

import { type BusinessStatus } from "@serdeo/contracts/platform"
import { useTranslations } from "next-intl"

import { StatusBadge, type Tone } from "@serdeo/ui/patterns/status-badge"

const tones: Record<BusinessStatus, Tone> = {
  active: "green",
  trial: "blue",
  "past-due": "amber",
  ended: "amber",
  suspended: "red",
  cancelled: "neutral",
}

export function BusinessStatusBadge({ status }: { status: BusinessStatus }) {
  const t = useTranslations("platform.status")
  return <StatusBadge tone={tones[status]}>{t(status)}</StatusBadge>
}

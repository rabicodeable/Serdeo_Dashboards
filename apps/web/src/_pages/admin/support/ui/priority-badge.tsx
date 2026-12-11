import { type ticketPriorities } from "@serdeo/contracts/ticket"
import { useTranslations } from "next-intl"

import { StatusBadge, type Tone } from "@serdeo/ui/patterns/status-badge"

type Priority = (typeof ticketPriorities)[number]

const tones: Record<Priority, Tone> = {
  low: "neutral",
  normal: "neutral",
  high: "amber",
  urgent: "red",
}

export const PriorityBadge = ({ priority }: { priority: Priority }) => (
  <StatusBadge tone={tones[priority]}>
    {useTranslations("admin.support.priorities")(priority)}
  </StatusBadge>
)

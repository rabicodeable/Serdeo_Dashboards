import { type Ticket } from "@serdeo/contracts/ticket"
import { useTranslations } from "next-intl"

import { StatusBadge, type Tone } from "@serdeo/ui/patterns/status-badge"

const tones: Record<Ticket["status"], Tone> = {
  open: "amber",
  answered: "blue",
  closed: "neutral",
}

export const TicketStatusBadge = ({ status }: Pick<Ticket, "status">) => (
  <StatusBadge tone={tones[status]}>
    {useTranslations("tickets.status")(status)}
  </StatusBadge>
)

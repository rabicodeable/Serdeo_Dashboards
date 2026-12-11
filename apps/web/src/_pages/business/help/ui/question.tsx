"use client"

import { TicketConversation } from "@/entities/ticket"
import { routes } from "@/shared/routes"

export const Question = ({ id }: { id: string }) => (
  <TicketConversation
    source="tickets"
    id={id}
    back={routes.help}
    side="business"
  />
)

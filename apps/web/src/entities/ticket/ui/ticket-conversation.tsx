"use client"

import { type TicketDetails } from "@serdeo/contracts/ticket"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { type Route } from "next"
import { useTranslations } from "next-intl"
import { type ReactNode } from "react"

import { Card } from "@serdeo/ui/components/card"
import { toast } from "@serdeo/ui/components/toast"
import { SuccessIcon } from "@serdeo/ui/icons"
import { ActionMenu } from "@serdeo/ui/patterns/action-menu"
import {
  Bubble,
  Composer,
  Conversation,
} from "@serdeo/ui/patterns/conversation"
import { Dots } from "@serdeo/ui/patterns/dots"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { useAction } from "@/shared/api"
import { useFormat } from "@/shared/format"
import { BackLink, FormSkeleton, LoadError } from "@/shared/ui"
import {
  closeTicket,
  replyToTicket,
  ticketQueries,
  type TicketSource,
} from "../api/ticket-api"
import { TicketStatusBadge } from "./ticket-status-badge"

/** One question with all answers. The same page for a business and for Serdeo staff. */
export function TicketConversation({
  source,
  id,
  back,
  side,
  note,
  aside,
}: {
  source: TicketSource
  id: string
  back: Route
  /** Whose messages are on the own side. */
  side: "business" | "serdeo"
  note?: (ticket: TicketDetails) => ReactNode
  /** Cards next to the messages, or below them on phones. */
  aside?: (ticket: TicketDetails) => ReactNode
}) {
  const t = useTranslations("tickets")
  const format = useFormat()
  const cache = useQueryClient()
  const queries = ticketQueries(source)
  const ticket = useQuery(queries.details(id))

  const store = (updated: TicketDetails) => {
    cache.setQueryData(queries.details(id).queryKey, updated)
    void cache.invalidateQueries({ queryKey: [source, "list"] })
  }
  const reply = useAction({
    mutationFn: (text: string) => replyToTicket(source, id, text),
    onSuccess: store,
  })
  const close = useAction({
    mutationFn: () => closeTicket(source, id),
    onSuccess: (updated) => {
      store(updated)
      toast.success({ title: t("closed") })
    },
  })

  if (ticket.isError) return <LoadError query={ticket} />
  if (!ticket.data) return <FormSkeleton />
  const { subject, number, topic, status, messages } = ticket.data

  return (
    <>
      <PageHeader
        back={<BackLink href={back} />}
        title={<bdi>{subject}</bdi>}
        badge={<TicketStatusBadge status={status} />}
        description={
          <Dots items={[number, t(`topic.${topic}`), note?.(ticket.data)]} />
        }
        actions={
          status !== "closed" && (
            <ActionMenu
              actions={[
                {
                  label: t("close"),
                  icon: SuccessIcon,
                  onSelect: () => close.mutate(),
                },
              ]}
            />
          )
        }
      />
      <div className="grid items-start gap-4 md:gap-6 lg:grid-cols-3">
        <Card className="gap-0 py-0 lg:col-span-2">
          <Conversation label={t("messages")} size={messages.length}>
            {messages.map(({ id: key, from, author, text, at }) => (
              <Bubble
                key={key}
                side={from === side ? "own" : "other"}
                meta={<Dots items={[author, format.moment(at)]} />}
              >
                {text}
              </Bubble>
            ))}
          </Conversation>
          <div className="border-t p-4">
            <Composer
              label={t(status === "closed" ? "writeAgain" : "write")}
              sendLabel={t("send")}
              onSend={reply.mutateAsync}
            />
          </div>
        </Card>
        {aside && (
          <div className="flex flex-col gap-4 md:gap-6">
            {aside(ticket.data)}
          </div>
        )}
      </div>
    </>
  )
}

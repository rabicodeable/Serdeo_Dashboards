"use client"

import { type ChatDetails } from "@serdeo/contracts/inbox"
import { type Route } from "next"
import { useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import { Skeleton } from "@serdeo/ui/components/skeleton"
import { toast } from "@serdeo/ui/components/toast"
import {
  AiIcon,
  BackIcon,
  CallIcon,
  CustomersIcon,
  LeadsIcon,
  SuccessIcon,
} from "@serdeo/ui/icons"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { ActionMenu } from "@serdeo/ui/patterns/action-menu"
import {
  Bubble,
  ChatEvent,
  Conversation,
} from "@serdeo/ui/patterns/conversation"
import { Dots } from "@serdeo/ui/patterns/dots"
import { Notice } from "@serdeo/ui/patterns/notice"
import { useUi } from "@serdeo/ui/patterns/ui-provider"
import { useCan, useFeature } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import { LoadError } from "@/shared/ui"
import { chatQuery, useChatAction } from "../api/inbox"
import { ModeBadge } from "./mode-badge"
import { Reply } from "./reply"

export function ChatView({ id, onClose }: { id: string; onClose: () => void }) {
  const chat = useQuery(chatQuery(id))

  if (chat.data) return <Chat chat={chat.data} onClose={onClose} />
  if (chat.isError) return <LoadError query={chat} />
  return (
    <div aria-hidden="true" className="flex flex-col gap-4 p-4">
      <Skeleton className="h-10 w-1/2" />
      <Skeleton className="h-16 w-2/3" />
      <Skeleton className="ms-auto h-16 w-2/3" />
    </div>
  )
}

function Chat({ chat, onClose }: { chat: ChatDetails; onClose: () => void }) {
  const t = useTranslations("inbox")
  const { labels } = useUi()
  const can = useCan()
  const hasAssistant = useFeature()("assistant")
  const format = useFormat()
  const router = useRouter()
  const { id, mode, name, phone, customerId, channel, reason } = chat

  const change = useChatAction(id, (path) => {
    if (path === "lead") toast.success({ title: t("leadSaved") })
  })
  const setMode = (next: "assistant" | "team" | "closed") =>
    change.mutate({ path: "mode", body: { mode: next } })
  const manage = can("inbox.reply")

  return (
    <section
      aria-label={name || t("visitor")}
      className="flex min-h-0 flex-col max-md:min-h-[calc(100dvh-12rem)]"
    >
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b bg-card/95 px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 backdrop-blur-md">
        <Button
          variant="ghost"
          size="icon"
          aria-label={labels.back}
          onClick={onClose}
          className="-ms-2 md:hidden"
        >
          <BackIcon />
        </Button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-semibold">
            {name || t("visitor")}
          </h2>
          <p className="truncate text-[0.8125rem] text-muted-foreground">
            <Dots items={[t(`channel.${channel}`), phone]} />
          </p>
        </div>
        <span className="max-lg:hidden">
          <ModeBadge mode={mode} />
        </span>
        {manage && mode !== "team" && (
          <ActionButton
            variant="outline"
            pending={change.isPending && change.variables.path === "mode"}
            onClick={() => setMode("team")}
          >
            {t(mode === "closed" ? "reopen" : "takeOver")}
          </ActionButton>
        )}
        <ActionMenu
          actions={[
            manage &&
              hasAssistant &&
              mode === "team" && {
                label: t("handBack"),
                icon: AiIcon,
                onSelect: () => setMode("assistant"),
              },
            !!phone && {
              label: t("call"),
              icon: CallIcon,
              onSelect: () =>
                window.location.assign(`tel:${phone.replace(/[^+\d]/g, "")}`),
            },
            !!customerId && {
              label: t("openCustomer"),
              icon: CustomersIcon,
              onSelect: () => router.push(routes.customer(customerId) as Route),
            },
            can("lead.manage") &&
              !customerId &&
              !!phone && {
                label: t("saveLead"),
                icon: LeadsIcon,
                onSelect: () => change.mutate({ path: "lead" }),
              },
            manage &&
              mode !== "closed" && {
                label: t("close"),
                icon: SuccessIcon,
                onSelect: () => setMode("closed"),
              },
          ]}
        />
      </header>

      {reason && (
        <div className="p-4 pb-0">
          <Notice tone="warning" title={t(`reason.${reason}`)}>
            {t("reason.help")}
          </Notice>
        </div>
      )}

      <Conversation
        label={t("messages")}
        size={chat.messages.length}
        className="flex-1 max-md:overflow-visible max-md:pb-24"
      >
        {chat.messages.map((message) =>
          message.from === "event" ? (
            <ChatEvent key={message.id}>
              {t(`event.${message.event}`)}
            </ChatEvent>
          ) : (
            <Bubble
              key={message.id}
              side={
                message.from === "customer"
                  ? "other"
                  : message.from === "note"
                    ? "note"
                    : "own"
              }
              meta={
                <Dots
                  items={[
                    message.from !== "customer" && t(`from.${message.from}`),
                    format.moment(message.at),
                  ]}
                />
              }
            >
              {message.text}
            </Bubble>
          ),
        )}
      </Conversation>
      {manage && <Reply key={chat.reply} chat={chat} />}
    </section>
  )
}

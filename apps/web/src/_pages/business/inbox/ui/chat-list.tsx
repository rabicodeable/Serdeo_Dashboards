"use client"

import { chatViews, type Chat } from "@serdeo/contracts/inbox"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { Skeleton } from "@serdeo/ui/components/skeleton"
import { MessageIcon } from "@serdeo/ui/icons"
import { Avatar } from "@serdeo/ui/patterns/person"
import { SearchInput } from "@serdeo/ui/patterns/search-input"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { ViewTabs } from "@serdeo/ui/patterns/view-tabs"
import { useFormat } from "@/shared/format"
import { LoadError } from "@/shared/ui"
import { chatsQuery } from "../api/inbox"
import { ModeBadge } from "./mode-badge"

type Search = { view: (typeof chatViews)[number]; q: string }

export function ChatList({
  search,
  open,
  onSearch,
  onOpen,
}: {
  search: Search
  open: string
  onSearch: (patch: Partial<Search>) => void
  onOpen: (id: string) => void
}) {
  const t = useTranslations("inbox")
  const chats = useQuery(chatsQuery(search))

  return (
    <>
      <div className="flex flex-col gap-3 border-b p-4 pb-0 max-md:pt-0">
        <SearchInput
          value={search.q}
          onChange={(q) => onSearch({ q })}
          placeholder={t("search")}
          busy={chats.isPlaceholderData}
        />
        <div className="-mb-px">
          <ViewTabs
            label={t("views.label")}
            value={search.view}
            onChange={(view) => onSearch({ view })}
            options={chatViews.map((view) => ({
              value: view,
              label: t(`views.${view}`),
              count: chats.data?.counts[view],
            }))}
          />
        </div>
      </div>
      {chats.isError && !chats.data ? (
        <LoadError query={chats} />
      ) : !chats.data ? (
        <ListPlaceholder />
      ) : chats.data.items.length ? (
        <ul className="min-h-0 flex-1 divide-y overflow-y-auto bg-card">
          {chats.data.items.map((chat) => (
            <li key={chat.id}>
              <ChatRow
                chat={chat}
                active={chat.id === open}
                onOpen={() => onOpen(chat.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <StateMessage
          icon={MessageIcon}
          tone="neutral"
          title={t("empty")}
          description={t("emptyHelp")}
        />
      )}
    </>
  )
}

function ChatRow({
  chat: { name, channel, mode, unread, last },
  active,
  onOpen,
}: {
  chat: Chat
  active: boolean
  onOpen: () => void
}) {
  const t = useTranslations("inbox")
  const format = useFormat()
  const title = name || t("visitor")

  return (
    <button
      type="button"
      aria-current={active}
      onClick={onOpen}
      className="flex w-full gap-3 p-4 text-start transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current=true]:bg-accent/60"
    >
      <Avatar name={title} className="size-10" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate font-semibold">{title}</span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {format.moment(last.at)}
          </span>
        </span>
        <span className="block truncate text-[0.8125rem] text-muted-foreground">
          <bdi>{last.text}</bdi>
        </span>
        <span className="mt-1.5 flex items-center gap-2">
          <ModeBadge mode={mode} />
          <span className="text-xs text-muted-foreground">
            {t(`channel.${channel}`)}
          </span>
          {unread > 0 && !active && (
            <span className="ms-auto grid size-5 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              <span className="sr-only">{t("unread")}</span>
              {unread}
            </span>
          )}
        </span>
      </span>
    </button>
  )
}

const ListPlaceholder = () => (
  <div aria-hidden="true" className="flex flex-col gap-5 p-4">
    {Array.from({ length: 5 }, (_, index) => (
      <div key={index} className="flex gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4" />
        </div>
      </div>
    ))}
  </div>
)

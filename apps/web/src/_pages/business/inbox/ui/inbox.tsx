"use client"

import { cn } from "cn"
import { useQueryStates } from "nuqs"
import { useTranslations } from "next-intl"

import { Card } from "@serdeo/ui/components/card"
import { MessageIcon } from "@serdeo/ui/icons"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { inboxParams } from "../model/params"
import { ChatList } from "./chat-list"
import { ChatView } from "./chat-view"
import { InboxHeader } from "./inbox-header"

/** Two parts next to each other on a computer. On phones a chat fills the screen. */
export function Inbox() {
  const t = useTranslations("inbox")
  const [state, setState] = useQueryStates(inboxParams)
  const { chat, ...search } = state

  return (
    <>
      <div className={cn(chat && "max-md:sr-only")}>
        <InboxHeader />
      </div>
      <Card className="gap-0 overflow-hidden py-0 max-md:-mx-4 max-md:rounded-none max-md:bg-transparent max-md:shadow-none max-md:ring-0 md:grid md:h-[calc(100dvh-10rem)] md:min-h-120 md:grid-cols-[18rem_1fr] xl:grid-cols-[21rem_1fr]">
        <div
          className={cn(
            "flex min-h-0 flex-col md:border-e",
            chat && "max-md:hidden",
          )}
        >
          <ChatList
            search={search}
            open={chat}
            onSearch={(patch) => void setState(patch)}
            onOpen={(id) => void setState({ chat: id })}
          />
        </div>
        {chat ? (
          <ChatView
            key={chat}
            id={chat}
            onClose={() => void setState({ chat: "" })}
          />
        ) : (
          <div className="grid place-items-center max-md:hidden">
            <StateMessage
              icon={MessageIcon}
              title={t("choose")}
              description={t("chooseHelp")}
            />
          </div>
        )}
      </Card>
    </>
  )
}

"use client"

import { useTranslations } from "next-intl"
import { useState } from "react"

import { Card } from "@serdeo/ui/components/card"
import {
  Bubble,
  Composer,
  Conversation,
} from "@serdeo/ui/patterns/conversation"
import { useAction } from "@/shared/api"
import { testAssistant } from "../api/assistant"

/** Write as a customer. Nothing is saved, booked or sent. */
export function TestChat() {
  const t = useTranslations("assistant.test")
  const [messages, setMessages] = useState<
    { side: "own" | "other"; text: string }[]
  >([])
  const { mutateAsync } = useAction({
    mutationFn: testAssistant,
    onSuccess: (answer, text) =>
      setMessages((old) => [
        ...old,
        { side: "own", text },
        { side: "other", text: answer.text },
      ]),
  })

  return (
    <Card className="max-w-3xl gap-0 py-0">
      <p className="border-b p-4 text-muted-foreground">{t("help")}</p>
      <Conversation label={t("label")} size={messages.length} className="h-80">
        {messages.map(({ side, text }, index) => (
          <Bubble key={index} side={side}>
            {text}
          </Bubble>
        ))}
      </Conversation>
      <div className="border-t p-4">
        <Composer
          label={t("write")}
          sendLabel={t("send")}
          onSend={mutateAsync}
        />
      </div>
    </Card>
  )
}

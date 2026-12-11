"use client"

import { templates, type ChatDetails } from "@serdeo/contracts/inbox"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Composer } from "@serdeo/ui/patterns/conversation"
import { Segmented } from "@serdeo/ui/patterns/segmented"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { useChatAction } from "../api/inbox"

const kinds = ["message", "note"] as const

/** What the team can send now. A private note is always possible. */
export function Reply({ chat: { id, reply } }: { chat: ChatDetails }) {
  const t = useTranslations("inbox")
  const send = useChatAction(id)
  const [kind, setKind] = useState<(typeof kinds)[number]>("message")
  const [template, setTemplate] = useState("")
  const note = kind === "note"

  return (
    <div className="flex flex-col gap-3 border-t bg-card p-3 max-md:fixed max-md:inset-x-0 max-md:bottom-[calc(4rem+env(safe-area-inset-bottom))] max-md:z-30 md:p-4">
      <Segmented
        label={t("kind.label")}
        options={kinds.map((value) => ({ value, label: t(`kind.${value}`) }))}
        value={kind}
        onChange={setKind}
      />
      {note || reply === "free" ? (
        <Composer
          key={kind}
          label={t(note ? "writeNote" : "write")}
          sendLabel={t(note ? "addNote" : "send")}
          onSend={(text) =>
            send.mutateAsync({ path: "messages", body: { text, note } })
          }
        />
      ) : reply === "template" ? (
        <div className="flex flex-col gap-2">
          <p className="text-[0.8125rem] text-muted-foreground">
            {t("template.why")}
          </p>
          <div className="flex gap-2">
            <SelectInput
              aria-label={t("template.label")}
              placeholder={t("template.label")}
              value={template}
              onChange={setTemplate}
              options={templates.map((value) => ({
                value,
                label: t(`template.${value}`),
              }))}
            />
            <ActionButton
              pending={send.isPending}
              disabled={!template}
              onClick={() =>
                send.mutate(
                  { path: "template", body: { template } },
                  { onSuccess: () => setTemplate("") },
                )
              }
            >
              {t("send")}
            </ActionButton>
          </div>
        </div>
      ) : (
        <p className="text-muted-foreground">{t(`cannot.${reply}`)}</p>
      )}
    </div>
  )
}

"use client"

import {
  ticketDetails,
  ticketInput,
  ticketTopics,
} from "@serdeo/contracts/ticket"
import { useQueryClient } from "@tanstack/react-query"
import { type Route } from "next"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { Input } from "@serdeo/ui/components/input"
import { Textarea } from "@serdeo/ui/components/textarea"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { api } from "@/shared/api"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { routes } from "@/shared/routes"

export function QuestionForm({ onDone }: { onDone: () => void }) {
  const t = useTranslations("tickets")
  const router = useRouter()
  const cache = useQueryClient()

  const form = useAppForm(ticketInput, { subject: "", text: "" })
  const { control } = form
  const action = useFormAction(form, {
    send: (body) => api(ticketDetails, "/tickets", { body }),
    onSuccess: ({ id }) => {
      void cache.invalidateQueries({ queryKey: ["tickets"] })
      onDone()
      router.push(routes.question(id) as Route)
    },
  })

  return (
    <FormWindow
      title={t("help.ask")}
      description={t("help.formText")}
      submitLabel={t("send")}
      action={action}
      onCancel={onDone}
    >
      <FormField control={control} name="subject" label={t("columns.subject")}>
        {(field) => <Input autoComplete="off" {...field} />}
      </FormField>
      <FormField control={control} name="topic" label={t("columns.topic")}>
        {({ value = "", ...field }) => (
          <SelectInput
            {...field}
            value={value}
            options={ticketTopics.map((topic) => ({
              value: topic,
              label: t(`topic.${topic}`),
            }))}
          />
        )}
      </FormField>
      <FormField
        control={control}
        name="text"
        label={t("help.question")}
        description={t("help.questionHelp")}
      >
        {(field) => <Textarea dir="auto" className="min-h-32" {...field} />}
      </FormField>
    </FormWindow>
  )
}

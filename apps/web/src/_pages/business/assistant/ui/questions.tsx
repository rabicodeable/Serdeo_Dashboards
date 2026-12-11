"use client"

import { questionsForm, type Assistant } from "@serdeo/contracts/assistant"
import { useTranslations } from "next-intl"
import { useFieldArray, type Control } from "react-hook-form"
import { type z } from "zod"

import { Button } from "@serdeo/ui/components/button"
import { Input } from "@serdeo/ui/components/input"
import { Textarea } from "@serdeo/ui/components/textarea"
import { AddIcon, DeleteIcon } from "@serdeo/ui/icons"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { IconButton } from "@serdeo/ui/patterns/icon-button"
import { useCan } from "@/shared/auth"
import { FormCard } from "@/shared/form"
import { saveAssistant, useStoreAssistant } from "../api/assistant"

type Values = z.infer<typeof questionsForm>

export function Questions({ assistant }: { assistant: Assistant }) {
  const can = useCan()

  return (
    <div className="max-w-3xl">
      <FormCard
        schema={questionsForm}
        values={assistant.questions}
        disabled={!can("assistant.manage")}
        send={(input) => saveAssistant("questions", input)}
        onSaved={useStoreAssistant()}
      >
        {(control) => <QuestionFields control={control} />}
      </FormCard>
    </div>
  )
}

function QuestionFields({ control }: { control: Control<Values> }) {
  const t = useTranslations("assistant.questions")
  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
  })

  return (
    <>
      <p className="text-muted-foreground">{t("help")}</p>
      <ul className="flex flex-col gap-4">
        {fields.map(({ id }, index) => (
          <li key={id} className="flex items-start gap-2 rounded-xl border p-4">
            <div className="flex min-w-0 flex-1 flex-col gap-4">
              <FormField
                control={control}
                name={`questions.${index}.question`}
                label={t("question")}
              >
                {(field) => <Input dir="auto" autoComplete="off" {...field} />}
              </FormField>
              <FormField
                control={control}
                name={`questions.${index}.answer`}
                label={t("answer")}
              >
                {(field) => (
                  <Textarea dir="auto" className="min-h-18" {...field} />
                )}
              </FormField>
            </div>
            <IconButton
              icon={DeleteIcon}
              label={t("remove", { number: index + 1 })}
              onClick={() => remove(index)}
            />
          </li>
        ))}
      </ul>
      <Button
        variant="outline"
        className="self-start"
        disabled={fields.length >= 50}
        onClick={() => append({ question: "", answer: "" })}
      >
        <AddIcon />
        {t("add")}
      </Button>
    </>
  )
}

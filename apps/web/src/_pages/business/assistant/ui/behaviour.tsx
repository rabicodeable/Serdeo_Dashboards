"use client"

import {
  behaviourForm,
  rules,
  tones,
  type Assistant,
} from "@serdeo/contracts/assistant"
import { useTranslations } from "next-intl"

import { Textarea } from "@serdeo/ui/components/textarea"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { useCan } from "@/shared/auth"
import { FormCard } from "@/shared/form"
import { saveAssistant, useStoreAssistant } from "../api/assistant"

export function Behaviour({ assistant }: { assistant: Assistant }) {
  const t = useTranslations("assistant.behaviour")
  const can = useCan()

  return (
    <div className="max-w-3xl">
      <FormCard
        schema={behaviourForm}
        values={assistant.behaviour}
        disabled={!can("assistant.manage")}
        send={(input) => saveAssistant("behaviour", input)}
        onSaved={useStoreAssistant()}
      >
        {(control) => (
          <>
            <FormField control={control} name="tone" label={t("tone")}>
              {(field) => (
                <SelectInput
                  {...field}
                  options={tones.map((tone) => ({
                    value: tone,
                    label: t(`tones.${tone}`),
                  }))}
                />
              )}
            </FormField>
            <FormField
              control={control}
              name="instructions"
              label={t("instructions")}
              description={t("instructionsHelp")}
              optional
            >
              {(field) => (
                <Textarea dir="auto" className="min-h-32" {...field} />
              )}
            </FormField>
            {(["book", "change", "pay"] as const).map((name) => (
              <FormField
                key={name}
                control={control}
                name={name}
                label={t(name)}
                description={t(`${name}Help`)}
              >
                {(field) => (
                  <SelectInput
                    {...field}
                    options={rules.map((rule) => ({
                      value: rule,
                      label: t(`rules.${rule}`),
                    }))}
                  />
                )}
              </FormField>
            ))}
          </>
        )}
      </FormCard>
    </div>
  )
}

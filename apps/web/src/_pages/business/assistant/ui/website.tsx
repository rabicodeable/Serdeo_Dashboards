"use client"

import { websiteForm, type Assistant } from "@serdeo/contracts/assistant"
import { useTranslations } from "next-intl"
import { Controller } from "react-hook-form"

import { Button } from "@serdeo/ui/components/button"
import { Input } from "@serdeo/ui/components/input"
import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { CopyIcon } from "@serdeo/ui/icons"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { Section } from "@serdeo/ui/patterns/section"
import { SwitchRow } from "@serdeo/ui/patterns/switch-row"
import { useCan } from "@/shared/auth"
import { FormCard } from "@/shared/form"
import { saveAssistant, useStoreAssistant } from "../api/assistant"

export function Website({ assistant }: { assistant: Assistant }) {
  const t = useTranslations("assistant.website")
  const can = useCan()

  const copy = async () => {
    await navigator.clipboard.writeText(assistant.embedCode)
    toast.success({ title: t("copied") })
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4 md:gap-6">
      <Section
        title={t("codeTitle")}
        action={
          <Button variant="outline" onClick={() => void copy()}>
            <CopyIcon />
            {t("copy")}
          </Button>
        }
      >
        <p className="mb-3 text-muted-foreground">{t("codeHelp")}</p>
        <code
          dir="ltr"
          className="block rounded-lg bg-sidebar p-4 text-[0.8125rem] wrap-anywhere text-white"
        >
          {assistant.embedCode}
        </code>
      </Section>
      <FormCard
        schema={websiteForm}
        values={assistant.website}
        disabled={!can("assistant.manage")}
        send={(input) => saveAssistant("website", input)}
        onSaved={useStoreAssistant()}
      >
        {(control) => (
          <>
            <Controller
              control={control}
              name="on"
              render={({ field }) => (
                <SwitchRow
                  title={t("show")}
                  text={t("showHelp")}
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={control}
                name="greeting.en"
                label={t("greetingEn")}
              >
                {(field) => <Input dir="ltr" autoComplete="off" {...field} />}
              </FormField>
              <FormField
                control={control}
                name="greeting.ar"
                label={t("greetingAr")}
                optional
              >
                {(field) => <Input dir="rtl" autoComplete="off" {...field} />}
              </FormField>
            </div>
            <FormField
              control={control}
              name="sites"
              label={t("sites")}
              description={t("sitesHelp")}
              optional
            >
              {(field) => <Textarea dir="ltr" {...field} />}
            </FormField>
          </>
        )}
      </FormCard>
    </div>
  )
}

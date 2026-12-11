"use client"

import {
  settingsForms,
  type SettingsForm as Name,
} from "@serdeo/contracts/settings"
import { useRouter } from "next/navigation"
import { type ReactNode } from "react"
import {
  type Control,
  type DefaultValues,
  type FieldValues,
} from "react-hook-form"
import { type z } from "zod"

import { useCan } from "@/shared/auth"
import { FormCard } from "@/shared/form"
import { saveSettings, useStoreSettings } from "../api/settings"

type Forms = typeof settingsForms

/** Saves one part of the settings. */
export function SettingsForm<Form extends Name>({
  form,
  values,
  children,
}: {
  form: Form
  values: z.input<Forms[Form]>
  children: (
    control: Control<z.input<Forms[Form]>, unknown, z.output<Forms[Form]>>,
  ) => ReactNode
}) {
  const router = useRouter()
  const store = useStoreSettings()
  const can = useCan()

  return (
    <FormCard
      schema={
        settingsForms[form] as unknown as z.ZodType<
          z.output<Forms[Form]> & FieldValues,
          z.input<Forms[Form]> & FieldValues
        >
      }
      values={values as DefaultValues<z.input<Forms[Form]> & FieldValues>}
      disabled={!can("settings.manage")}
      send={(input) => saveSettings(form, input)}
      onSaved={(updated) => {
        store(updated)
        // The name of the business is also in the menu
        if (form === "profile") router.refresh()
      }}
    >
      {children as never}
    </FormCard>
  )
}

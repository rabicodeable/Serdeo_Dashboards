"use client"

import { platformRules } from "@serdeo/contracts/staff"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { useCan } from "@/shared/auth"
import { FormCard } from "@/shared/form"
import { FormSkeleton, LoadError } from "@/shared/ui"
import { rulesQuery, saveRules } from "../api/settings"
import { SettingsHeader } from "./settings-header"

const names = [
  "graceDays",
  "warnPercent",
  "spikeTimes",
  "viewMinutes",
  "creditMonths",
] as const

export function Rules() {
  const t = useTranslations("admin.settings")
  const can = useCan()
  const cache = useQueryClient()
  const rules = useQuery(rulesQuery)

  return (
    <>
      <SettingsHeader />
      {rules.data ? (
        <div className="max-w-2xl">
          <FormCard
            schema={platformRules}
            values={rules.data}
            disabled={!can("platform.settings.manage")}
            send={saveRules}
            onSaved={(saved) => cache.setQueryData(rulesQuery.queryKey, saved)}
          >
            {(control) =>
              names.map((name) => (
                <FormField
                  key={name}
                  control={control}
                  name={name}
                  label={t(name)}
                >
                  {(field) => <AmountInput {...field} decimals={0} />}
                </FormField>
              ))
            }
          </FormCard>
        </div>
      ) : rules.isError ? (
        <LoadError query={rules} />
      ) : (
        <FormSkeleton />
      )}
    </>
  )
}

"use client"

import { reviewForm } from "@serdeo/contracts/marketing"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { Controller } from "react-hook-form"

import { Input } from "@serdeo/ui/components/input"
import { SendIcon, ShowIcon } from "@serdeo/ui/icons"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { StatCard, StatGrid } from "@serdeo/ui/patterns/stat-card"
import { SwitchRow } from "@serdeo/ui/patterns/switch-row"
import { useCan } from "@/shared/auth"
import { FormCard } from "@/shared/form"
import { useFormat } from "@/shared/format"
import { DashboardSkeleton, LoadError } from "@/shared/ui"
import { reviewsQuery, saveReviews } from "../api/marketing"
import { MarketingHeader } from "./marketing-header"

export function ReviewRequests() {
  const t = useTranslations("marketing.reviews")
  const can = useCan()
  const format = useFormat()
  const cache = useQueryClient()
  const reviews = useQuery(reviewsQuery)

  if (reviews.isError) return <LoadError query={reviews} />
  if (!reviews.data) return <DashboardSkeleton />
  const { form, sent, opened } = reviews.data

  return (
    <>
      <MarketingHeader />
      <StatGrid>
        <StatCard
          icon={SendIcon}
          label={t("sent")}
          value={format.number(sent)}
          note={t("lastDays")}
        />
        <StatCard
          icon={ShowIcon}
          label={t("opened")}
          value={format.number(opened)}
          note={t("lastDays")}
        />
      </StatGrid>
      <div className="max-w-3xl">
        <FormCard
          schema={reviewForm}
          values={form}
          disabled={!can("marketing.manage")}
          send={saveReviews}
          onSaved={(updated) =>
            cache.setQueryData(reviewsQuery.queryKey, updated)
          }
        >
          {(control) => (
            <>
              <Controller
                control={control}
                name="on"
                render={({ field }) => (
                  <SwitchRow
                    title={t("on")}
                    text={t("onHelp")}
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <FormField
                control={control}
                name="link"
                label={t("link")}
                description={t("linkHelp")}
              >
                {(field) => (
                  <Input type="url" dir="ltr" autoComplete="off" {...field} />
                )}
              </FormField>
              <FormField control={control} name="hours" label={t("hours")}>
                {(field) => <AmountInput {...field} decimals={0} />}
              </FormField>
            </>
          )}
        </FormCard>
      </div>
    </>
  )
}

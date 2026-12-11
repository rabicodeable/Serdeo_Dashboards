"use client"

import { features } from "@serdeo/access/features"
import { planLimitsInput, type PlanLimits } from "@serdeo/contracts/pricing"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { Controller } from "react-hook-form"

import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { MultiChips } from "@serdeo/ui/patterns/multi-chips"
import { Field, FieldError, FieldLabel } from "@serdeo/ui/components/field"
import { useCan } from "@/shared/auth"
import { FormCard } from "@/shared/form"
import { FormSkeleton, LoadError } from "@/shared/ui"
import { plansQuery, savePlan } from "../api/billing"
import { BillingHeader } from "./billing-header"

const numbers = ["assistant", "campaigns", "storage"] as const

export function Plans() {
  const plans = useQuery(plansQuery)

  return (
    <>
      <BillingHeader />
      {plans.data ? (
        <div className="grid items-start gap-4 md:gap-6 xl:grid-cols-3">
          {plans.data.map((plan) => (
            <Plan key={plan.id} plan={plan} />
          ))}
        </div>
      ) : plans.isError ? (
        <LoadError query={plans} />
      ) : (
        <FormSkeleton />
      )}
    </>
  )
}

/** Three forms on one page, so the ID of each field starts with the plan. */
function Plan({ plan: { id, ...values } }: { plan: PlanLimits }) {
  const t = useTranslations("admin.billing")
  const tPlan = useTranslations("platform.plan")
  const can = useCan()
  const cache = useQueryClient()

  return (
    <section aria-label={tPlan(id)}>
      <FormCard
        schema={planLimitsInput}
        values={values}
        disabled={!can("platform.billing.manage")}
        send={(input) => savePlan(id, input)}
        onSaved={() =>
          void cache.invalidateQueries({ queryKey: plansQuery.queryKey })
        }
      >
        {(control) => (
          <>
            <h2 className="text-base font-semibold">{tPlan(id)}</h2>
            {numbers.map((name) => (
              <Controller
                key={name}
                control={control}
                name={name}
                render={({ field, fieldState: { error, invalid } }) => (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor={`${id}-${name}`}>{t(name)}</FieldLabel>
                    <AmountInput
                      {...field}
                      id={`${id}-${name}`}
                      aria-invalid={invalid}
                      aria-describedby={
                        error ? `${id}-${name}-note` : undefined
                      }
                      decimals={0}
                    />
                    {error && (
                      <FieldError id={`${id}-${name}-note`}>
                        {error.message}
                      </FieldError>
                    )}
                  </Field>
                )}
              />
            ))}
            <Controller
              control={control}
              name="features"
              render={({ field }) => (
                <Field>
                  <FieldLabel id={`${id}-features-label`}>
                    {t("features")}
                  </FieldLabel>
                  <MultiChips
                    {...field}
                    id={`${id}-features`}
                    options={features.map((feature) => ({
                      value: feature,
                      label: t(`feature.${feature}`),
                    }))}
                  />
                </Field>
              )}
            />
          </>
        )}
      </FormCard>
    </section>
  )
}

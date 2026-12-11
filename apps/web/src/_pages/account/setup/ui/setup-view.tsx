"use client"

import { setupSteps, type Setup } from "@serdeo/contracts/setup"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { parseAsStringLiteral, useQueryState } from "nuqs"
import { type ComponentType } from "react"

import { Stepper } from "@serdeo/ui/patterns/stepper"
import { routes } from "@/shared/routes"
import { LinkButton, LoadError } from "@/shared/ui"
import { setupQuery } from "../api/setup-api"
import { SetupLoading } from "./setup-loading"
import { AreasStep, BusinessStep, HoursStep } from "./simple-steps"
import { DoneStep } from "./done-step"
import { ServicesStep } from "./services-step"
import { type StepProps } from "./step-form"

const steps = [...setupSteps, "done"] as const

const views: Record<(typeof setupSteps)[number], ComponentType<StepProps>> = {
  business: BusinessStep,
  services: ServicesStep,
  hours: HoursStep,
  areas: AreasStep,
}

export function SetupView() {
  const query = useQuery(setupQuery)

  if (query.data) return <Wizard setup={query.data} />
  return query.isError ? <LoadError query={query} /> : <SetupLoading />
}

function Wizard({ setup }: { setup: Setup }) {
  const t = useTranslations("setup")
  const queryClient = useQueryClient()
  const [step, setStep] = useQueryState(
    "step",
    parseAsStringLiteral(steps).withDefault(setup.next),
  )
  // The business comes first: without a name and a country nothing else makes sense
  const current =
    step !== "business" && !setup.business.trades.length ? "business" : step
  const index = steps.indexOf(current)
  const go = (by: number) => {
    void setStep(steps[index + by] ?? "done")
    window.scrollTo({ top: 0 })
  }

  if (current === "done") return <DoneStep />
  const View = views[current]

  return (
    <div className="flex flex-col gap-6 pt-2">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold tracking-tight md:text-2xl rtl:tracking-normal">
          {t("title")}
        </h1>
        <LinkButton href={routes.dashboard} variant="ghost" className="-me-3">
          {t("later")}
        </LinkButton>
      </div>
      <Stepper
        steps={setupSteps.map((name) => t(`steps.${name}`))}
        current={index}
        progressLabel={t("progress", {
          step: index + 1,
          total: setupSteps.length,
        })}
      />
      <View
        key={current}
        setup={setup}
        back={index > 0 ? () => go(-1) : undefined}
        skip={current === "business" ? undefined : () => go(1)}
        onSaved={(saved) => {
          queryClient.setQueryData(setupQuery.queryKey, saved)
          void queryClient.invalidateQueries({ queryKey: ["dashboard"] })
          go(1)
        }}
      />
    </div>
  )
}

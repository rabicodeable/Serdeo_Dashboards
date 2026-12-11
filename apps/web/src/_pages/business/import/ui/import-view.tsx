"use client"

import { type ImportCheck, type ImportRow } from "@serdeo/contracts/customer"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { SuccessIcon } from "@serdeo/ui/icons"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { Stepper } from "@serdeo/ui/patterns/stepper"
import { routes } from "@/shared/routes"
import { BackLink, LinkButton } from "@/shared/ui"
import { CheckRows } from "./check-rows"
import { ChooseFile } from "./choose-file"
import { MatchColumns } from "./match-columns"

type Stage =
  | { step: "choose" }
  | { step: "match"; table: string[][] }
  | {
      step: "check"
      table: string[][]
      rows: ImportRow[]
      first: number
      check: ImportCheck
    }
  | { step: "done"; added: number; updated: number; skipped: number }

const steps = ["choose", "match", "check"] as const

export function ImportView() {
  const t = useTranslations("customers.import")
  const queryClient = useQueryClient()
  const [stage, setStage] = useState<Stage>({ step: "choose" })
  const go = (next: Stage) => {
    setStage(next)
    window.scrollTo({ top: 0 })
  }
  const index = stage.step === "done" ? steps.length : steps.indexOf(stage.step)

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <PageHeader
        back={<BackLink href={routes.customers} />}
        title={t("title")}
        description={t("description")}
      />
      <Stepper
        steps={steps.map((step) => t(`steps.${step}`))}
        current={index}
        progressLabel={t("progress", {
          step: Math.min(index + 1, steps.length),
          total: steps.length,
        })}
      />
      {stage.step === "choose" && (
        <ChooseFile onRead={(table) => go({ step: "match", table })} />
      )}
      {stage.step === "match" && (
        <MatchColumns
          table={stage.table}
          back={() => go({ step: "choose" })}
          onChecked={(checked) =>
            go({ step: "check", table: stage.table, ...checked })
          }
        />
      )}
      {stage.step === "check" && (
        <CheckRows
          rows={stage.rows}
          first={stage.first}
          check={stage.check}
          back={() => go({ step: "match", table: stage.table })}
          onDone={(result) => {
            void queryClient.invalidateQueries({ queryKey: ["customers"] })
            void queryClient.invalidateQueries({ queryKey: ["dashboard"] })
            go({ step: "done", ...result })
          }}
        />
      )}
      {stage.step === "done" && (
        <StateMessage
          icon={SuccessIcon}
          title={t("done.title")}
          description={t("done.description", stage)}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <LinkButton href={routes.customers}>{t("done.view")}</LinkButton>
              <Button variant="outline" onClick={() => go({ step: "choose" })}>
                {t("done.again")}
              </Button>
            </div>
          }
        />
      )}
    </div>
  )
}

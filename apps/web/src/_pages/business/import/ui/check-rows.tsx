"use client"

import { type ImportCheck, type ImportRow } from "@serdeo/contracts/customer"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Card, CardContent, CardFooter } from "@serdeo/ui/components/card"
import { CustomersIcon, RepeatIcon, WarningIcon } from "@serdeo/ui/icons"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { DataTable, type Column } from "@serdeo/ui/patterns/data-table"
import { Segmented } from "@serdeo/ui/patterns/segmented"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { useAction } from "@/shared/api"
import { useFormat } from "@/shared/format"
import { FigureCards } from "@/shared/ui"
import { runImport } from "../api/import-api"

type Row = ImportCheck[number]

const tones = { new: "green", exists: "amber", error: "red" } as const
const order = { error: 0, exists: 1, new: 2 }
/** A long file is checked in full, but only this many rows are drawn. */
const shown = 200

export function CheckRows({
  rows,
  first,
  check,
  back,
  onDone,
}: {
  rows: ImportRow[]
  first: number
  check: ImportCheck
  back: () => void
  onDone: (result: { added: number; updated: number; skipped: number }) => void
}) {
  const t = useTranslations("customers.import")
  const format = useFormat()
  const [existing, setExisting] = useState<"skip" | "update">("skip")
  const count = (result: Row["result"]) =>
    check.filter((row) => row.result === result).length
  const total = {
    new: count("new"),
    exists: count("exists"),
    error: count("error"),
  }
  const willImport = total.new + (existing === "update" ? total.exists : 0)

  const run = useAction({
    mutationFn: () => runImport({ rows, existing }),
    onSuccess: onDone,
  })

  const line = (row: Row) => row.line + first - 1
  const result = (row: Row) => (
    <span className="flex flex-col items-end gap-0.5 sm:items-start">
      <StatusBadge tone={tones[row.result]}>
        {t(`check.results.${row.result}`)}
      </StatusBadge>
      {row.problem && (
        <span className="text-[0.8125rem] text-muted-foreground">
          {t(`check.problems.${row.problem}`)}
        </span>
      )}
    </span>
  )

  const columns: Column<Row>[] = [
    {
      id: "line",
      header: t("check.line"),
      cell: (row) => format.number(line(row)),
    },
    {
      id: "name",
      header: t("fields.name"),
      cell: (row) => <bdi className="font-medium">{row.name || "—"}</bdi>,
    },
    {
      id: "phone",
      header: t("fields.phone"),
      cell: (row) => <bdi dir="ltr">{row.phone || "—"}</bdi>,
    },
    {
      id: "email",
      header: t("fields.email"),
      wide: true,
      cell: (row) => <bdi dir="ltr">{row.email}</bdi>,
    },
    { id: "result", header: t("check.result"), cell: result },
  ]
  const sorted = check
    .toSorted((a, b) => order[a.result] - order[b.result] || a.line - b.line)
    .slice(0, shown)

  return (
    <div className="flex flex-col gap-6">
      <FigureCards
        items={[
          {
            icon: CustomersIcon,
            label: t("check.new"),
            value: format.number(total.new),
          },
          {
            icon: RepeatIcon,
            label: t("check.exists"),
            value: format.number(total.exists),
            note: t("check.existsNote"),
          },
          {
            icon: WarningIcon,
            label: t("check.errors"),
            value: format.number(total.error),
            trend: total.error ? "bad" : undefined,
            note: total.error ? t("check.errorsNote") : undefined,
          },
        ]}
      />
      <Card className="pb-0">
        <CardContent className="flex flex-col gap-5">
          {total.exists > 0 && (
            <div className="flex flex-col gap-2">
              <span className="font-medium">{t("check.existing")}</span>
              <Segmented
                label={t("check.existing")}
                value={existing}
                onChange={setExisting}
                options={[
                  { value: "skip", label: t("check.skip") },
                  { value: "update", label: t("check.update") },
                ]}
              />
            </div>
          )}
          <div className="-mx-4 sm:-mx-6">
            <DataTable
              columns={columns}
              rows={sorted}
              rowId={(row) => String(row.line)}
              card={(row) => (
                <div className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <bdi className="block truncate font-medium">
                      {row.name || "—"}
                    </bdi>
                    <span className="block text-[0.8125rem] text-muted-foreground">
                      {t("check.line")} {format.number(line(row))} ·{" "}
                      <bdi dir="ltr">{row.phone}</bdi>
                    </span>
                  </span>
                  {result(row)}
                </div>
              )}
            />
          </div>
          {check.length > shown && (
            <p className="text-[0.8125rem] text-muted-foreground">
              {t("check.shown", { count: shown })}
            </p>
          )}
        </CardContent>
        <CardFooter className="flex-wrap gap-2">
          <Button variant="outline" onClick={back}>
            {t("back")}
          </Button>
          <span className="flex-1" />
          <ActionButton
            pending={run.isPending}
            disabled={!willImport}
            onClick={() => run.mutate()}
          >
            {willImport
              ? t("check.import", { count: willImport })
              : t("check.nothing")}
          </ActionButton>
        </CardFooter>
      </Card>
    </div>
  )
}

"use client"

import {
  importFields,
  type ImportCheck,
  type ImportRow,
} from "@serdeo/contracts/customer"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@serdeo/ui/components/card"
import { toast } from "@serdeo/ui/components/toast"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { Field, FieldLabel } from "@serdeo/ui/components/field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import { SwitchRow } from "@serdeo/ui/patterns/switch-row"
import { useUi } from "@serdeo/ui/patterns/ui-provider"
import { useAction } from "@/shared/api"
import { checkImport } from "../api/import-api"
import { guessColumns, toRows, type Columns } from "../model/columns"

const needed = new Set(["name", "phone"])

export function MatchColumns({
  table,
  back,
  onChecked,
}: {
  table: string[][]
  back: () => void
  onChecked: (checked: {
    rows: ImportRow[]
    first: number
    check: ImportCheck
  }) => void
}) {
  const t = useTranslations("customers.import")
  const { labels } = useUi()
  const [guess] = useState(() => guessColumns(table[0] ?? []))
  const [columns, setColumns] = useState<Columns>(guess.columns)
  const [hasHeading, setHasHeading] = useState(guess.hasHeading)

  const width = Math.max(...table.map((row) => row.length))
  const heading = hasHeading ? table[0] : undefined
  const body = hasHeading ? table.slice(1) : table
  const rows = toRows(body, columns)
  const first = hasHeading ? 2 : 1

  const check = useAction({
    mutationFn: () => checkImport(rows),
    onSuccess: (result) => onChecked({ rows, first, check: result }),
  })

  const options = Array.from({ length: width }, (_, index) => ({
    value: String(index),
    label: heading?.[index] || t("match.column", { number: index + 1 }),
  }))

  return (
    <Card className="pb-0">
      <CardHeader>
        <CardTitle className="text-lg">{t("match.title")}</CardTitle>
        <CardDescription>{t("match.description")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <SwitchRow
          title={t("match.heading")}
          text={t("match.headingHelp")}
          checked={hasHeading}
          onChange={setHasHeading}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          {importFields.map((field) => (
            <Field key={field}>
              <FieldLabel htmlFor={`column-${field}`}>
                {t(`fields.${field}`)}
                {!needed.has(field) && (
                  <span className="font-normal text-muted-foreground">
                    ({labels.optional})
                  </span>
                )}
              </FieldLabel>
              <SelectInput
                id={`column-${field}`}
                value={String(columns[field])}
                onChange={(value) =>
                  setColumns({ ...columns, [field]: Number(value) })
                }
                options={
                  needed.has(field)
                    ? options
                    : [{ value: "-1", label: t("match.none") }, ...options]
                }
              />
            </Field>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-medium">{t("match.preview")}</h3>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-start text-[0.8125rem]">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr>
                  {importFields.map((field) => (
                    <th
                      key={field}
                      className="px-3 py-2 text-start font-medium"
                    >
                      {t(`fields.${field}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.slice(0, 3).map((row, index) => (
                  <tr key={index}>
                    {importFields.map((field) => (
                      <td key={field} className="max-w-48 truncate px-3 py-2">
                        <bdi>{row[field] || "—"}</bdi>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex-wrap gap-2">
        <Button variant="outline" onClick={back}>
          {t("back")}
        </Button>
        <span className="flex-1" />
        <ActionButton
          pending={check.isPending}
          disabled={!rows.length}
          onClick={() => {
            if (rows.length) check.mutate()
            else toast.error({ title: t("choose.empty") })
          }}
        >
          {t("match.check", { count: rows.length })}
        </ActionButton>
      </CardFooter>
    </Card>
  )
}

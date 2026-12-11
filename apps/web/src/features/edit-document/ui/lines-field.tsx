"use client"

import { cn } from "cn"
import {
  type documentInput,
  type DocumentInput,
} from "@serdeo/contracts/billing"
import { lineTotal } from "@serdeo/domain/document"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import {
  Controller,
  useFieldArray,
  useWatch,
  type UseFormReturn,
} from "react-hook-form"
import { type z } from "zod"

import { currencyDecimals } from "@serdeo/i18n/format"
import { Button } from "@serdeo/ui/components/button"
import { Checkbox } from "@serdeo/ui/components/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@serdeo/ui/components/dropdown-menu"
import { Input } from "@serdeo/ui/components/input"
import { AddIcon, DeleteIcon, ServicesIcon } from "@serdeo/ui/icons"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { IconButton } from "@serdeo/ui/patterns/icon-button"
import { Section } from "@serdeo/ui/patterns/section"
import { catalogQueries } from "@/shared/catalog"
import { useFormat } from "@/shared/format"
import { blankLine } from "../model/blank-line"

export function LinesField({
  form: { control, getValues },
  currency,
  withOptional,
}: {
  form: UseFormReturn<z.input<typeof documentInput>, unknown, DocumentInput>
  currency: string
  withOptional: boolean
}) {
  const t = useTranslations("billing.form")
  const format = useFormat()
  const services = useQuery(catalogQueries.services)
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "lines",
  })
  const lines = useWatch({ control, name: "lines" })

  const addService = (name: string, price: number) => {
    const line = { ...blankLine, name, price }
    const [first] = getValues("lines")
    const isBlank = fields.length === 1 && !first?.name && !first?.price
    if (isBlank) replace([line])
    else append(line)
  }

  return (
    <Section title={t("items")}>
      <ul className="flex flex-col gap-5">
        {fields.map(({ id }, index) => {
          const { quantity, price } = lines[index] ?? blankLine
          return (
            <li
              key={id}
              className={cn(
                "grid grid-cols-[1fr_1fr_auto] gap-3 max-md:border-b max-md:pb-5 md:grid-cols-[1fr_5.5rem_9rem_6.5rem_auto]",
                // On wide screens the first row works as the heading of the table
                index > 0 && "md:[&_[data-slot=field-label]]:sr-only",
              )}
            >
              <div className="max-md:col-span-3">
                <FormField
                  control={control}
                  name={`lines.${index}.name`}
                  label={t("item")}
                >
                  {(field) => <Input autoComplete="off" {...field} />}
                </FormField>
                {withOptional && (
                  <Controller
                    control={control}
                    name={`lines.${index}.optional`}
                    render={({ field: { value, onChange, ref } }) => (
                      <label className="mt-2 flex w-fit cursor-pointer items-center gap-2 text-[0.8125rem] text-muted-foreground">
                        <Checkbox
                          ref={ref}
                          checked={value}
                          onCheckedChange={onChange}
                        />
                        {t("optional")}
                      </label>
                    )}
                  />
                )}
              </div>
              <FormField
                control={control}
                name={`lines.${index}.quantity`}
                label={t("quantity")}
              >
                {(field) => <AmountInput {...field} />}
              </FormField>
              <FormField
                control={control}
                name={`lines.${index}.price`}
                label={t("price")}
              >
                {(field) => (
                  <AmountInput
                    {...field}
                    decimals={currencyDecimals(currency)}
                    unit={currency}
                  />
                )}
              </FormField>
              <p
                className={cn(
                  "self-start text-end font-medium tabular-nums max-md:hidden",
                  index ? "pt-2" : "pt-8",
                )}
              >
                {format.money(
                  lineTotal({ quantity: quantity || 0, price: price || 0 }),
                  currency,
                )}
              </p>
              <div className={index ? "max-md:pt-7" : "pt-7"}>
                <IconButton
                  icon={DeleteIcon}
                  label={t("remove")}
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                />
              </div>
            </li>
          )
        })}
      </ul>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => append(blankLine)}>
          <AddIcon />
          {t("addItem")}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>
            <ServicesIcon />
            {t("addService")}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-auto">
            {(services.data ?? []).map((service) => (
              <DropdownMenuItem
                key={service.id}
                onClick={() =>
                  addService(format.name(service.name), service.price)
                }
              >
                <span className="flex-1">{format.name(service.name)}</span>
                <span className="ps-6 text-muted-foreground">
                  {format.money(service.price, currency)}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Section>
  )
}

"use client"

import {
  type CustomerDocument,
  type InvoiceDetails,
  type QuoteDetails,
} from "@serdeo/contracts/billing"
import { lineTotal } from "@serdeo/domain/document"
import { useTranslations } from "next-intl"

import { Card } from "@serdeo/ui/components/card"
import { Checkbox } from "@serdeo/ui/components/checkbox"
import { useFormat } from "@/shared/format"
import { TotalsList } from "./totals-list"

/** A quote or invoice as the customer gets it: on screen, in print and behind the link. */
export function DocumentPaper({
  document,
  chosen,
  onChoose,
}: {
  document: QuoteDetails | InvoiceDetails | CustomerDocument
  /** Optional lines the customer picks right now. */
  chosen?: string[]
  onChoose?: (ids: string[]) => void
}) {
  const t = useTranslations("billing.paper")
  const format = useFormat()
  const { business, customer, currency, number } = document
  const isQuote = "version" in document
  const lines = document.lines.map((line) => ({
    ...line,
    chosen: chosen ? chosen.includes(line.id) : line.chosen,
  }))
  const day = (date: string | null) => (date ? format.date(date) : "–")

  const facts = isQuote
    ? [
        [t("created"), day(document.created)],
        [t("validUntil"), day(document.validUntil)],
      ]
    : [
        [t("issued"), day(document.issued)],
        [t("due"), day(document.due)],
      ]

  return (
    <Card
      data-paper
      className="gap-0 p-5 max-md:-mx-4 max-md:rounded-none max-md:ring-0 md:p-8"
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-base font-semibold">{business.name}</p>
          <p className="text-[0.8125rem] text-muted-foreground">
            {business.address}
            <br />
            <bdi dir="ltr">{business.phone}</bdi>
            <br />
            {t("taxNumber", { number: business.taxNumber })}
          </p>
        </div>
        <div className="shrink-0 text-end">
          <p className="text-xl font-semibold tracking-tight rtl:tracking-normal">
            {t(isQuote ? "quote" : "invoice")}
          </p>
          <p>{number || t("draft")}</p>
          {isQuote && document.version > 1 && (
            <p className="text-[0.8125rem] text-muted-foreground">
              {t("version", { version: document.version })}
            </p>
          )}
        </div>
      </header>

      <div className="my-6 flex flex-wrap justify-between gap-4 border-y py-4">
        <div>
          <p className="text-[0.8125rem] text-muted-foreground">
            {t(isQuote ? "preparedFor" : "billedTo")}
          </p>
          <p className="font-semibold">{customer.name}</p>
          <p className="text-[0.8125rem] text-muted-foreground">
            {customer.address}
          </p>
        </div>
        <dl className="grid grid-cols-[auto_auto] content-start gap-x-4 gap-y-1">
          {facts.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-end font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <table className="w-full text-start">
        <thead className="text-[0.8125rem] text-muted-foreground">
          <tr className="*:pb-2 *:font-medium">
            <th scope="col" className="text-start">
              {t("item")}
            </th>
            <th scope="col" className="text-end max-sm:hidden">
              {t("quantity")}
            </th>
            <th scope="col" className="text-end max-sm:hidden">
              {t("price")}
            </th>
            <th scope="col" className="text-end">
              {t("amount")}
            </th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.id} className="border-t *:py-3 *:align-top">
              <td className="pe-4">
                <span dir="auto" className="block font-medium">
                  {line.name}
                </span>
                <span className="block text-[0.8125rem] text-muted-foreground sm:hidden">
                  {format.number(line.quantity / 100)} ×{" "}
                  {format.money(line.price, currency)}
                </span>
                {line.optional &&
                  (onChoose ? (
                    <label className="mt-1.5 flex w-fit cursor-pointer items-center gap-2 text-primary">
                      <Checkbox
                        checked={line.chosen}
                        onCheckedChange={(checked) =>
                          onChoose(
                            lines
                              .filter((other) =>
                                other.id === line.id ? checked : other.chosen,
                              )
                              .map(({ id }) => id),
                          )
                        }
                      />
                      {t("add")}
                    </label>
                  ) : (
                    <span className="block text-[0.8125rem] text-muted-foreground">
                      {t(line.chosen ? "optionalChosen" : "optional")}
                    </span>
                  ))}
              </td>
              <td className="ps-4 text-end tabular-nums max-sm:hidden">
                {format.number(line.quantity / 100)}
              </td>
              <td className="ps-4 text-end tabular-nums max-sm:hidden">
                {format.money(line.price, currency)}
              </td>
              <td
                className={
                  line.optional && !line.chosen
                    ? "ps-4 text-end text-muted-foreground tabular-nums"
                    : "ps-4 text-end font-medium tabular-nums"
                }
              >
                {format.money(lineTotal(line), currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="ms-auto mt-2 w-full border-t pt-4 sm:w-72">
        <TotalsList
          lines={lines}
          discount={document.discount}
          taxRate={document.taxRate}
          currency={currency}
          deposit={isQuote ? document.deposit : 0}
          paid={isQuote ? 0 : document.paid}
        />
      </div>

      {document.note && (
        <p
          dir="auto"
          className="mt-6 whitespace-pre-line text-muted-foreground"
        >
          {document.note}
        </p>
      )}
    </Card>
  )
}

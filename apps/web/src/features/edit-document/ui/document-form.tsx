"use client"

import {
  documentInput,
  type BillingSettings,
  type DocumentKind,
  type InvoiceDetails,
  type QuoteDetails,
} from "@serdeo/contracts/billing"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { type Route } from "next"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"

import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { ActionBar, PageHeader } from "@serdeo/ui/patterns/page-header"
import { SearchSelect } from "@serdeo/ui/patterns/search-select"
import { Section } from "@serdeo/ui/patterns/section"
import { saveDocument, TotalsList } from "@/entities/billing"
import { catalogQueries } from "@/shared/catalog"
import {
  FormError,
  useAppForm,
  useFormAction,
  useUnsavedWarning,
} from "@/shared/form"
import { routes } from "@/shared/routes"
import { BackLink } from "@/shared/ui"
import { blankLine } from "../model/blank-line"
import { LinesField } from "./lines-field"

/** One page to write a quote or an invoice. It is saved as a draft, then sent from its own page. */
export function DocumentForm({
  kind,
  settings,
  document,
  customerId = "",
}: {
  kind: DocumentKind
  settings: BillingSettings
  document?: QuoteDetails | InvoiceDetails
  customerId?: string
}) {
  const t = useTranslations("billing.form")
  const router = useRouter()
  const cache = useQueryClient()
  const customers = useQuery(catalogQueries.customers)
  const isQuote = kind === "quotes"
  const { currency, taxRate } = settings

  const form = useAppForm(documentInput, {
    customerId: document?.customer.id ?? customerId,
    lines: document?.lines.map(({ name, quantity, price, optional }) => ({
      name,
      quantity,
      price,
      optional,
    })) ?? [blankLine],
    discount: document?.discount ?? 0,
    deposit: document && "deposit" in document ? document.deposit : 0,
    days: document?.days ?? settings[isQuote ? "quoteDays" : "invoiceDays"],
    note: document?.note ?? "",
  })
  const { control, formState } = form
  const [lines, discount, deposit] = useWatch({
    control,
    name: ["lines", "discount", "deposit"],
  })
  useUnsavedWarning(formState.isDirty && !formState.isSubmitSuccessful)

  const action = useFormAction(form, {
    send: (input) => saveDocument(kind, input, document?.id),
    onSuccess: async ({ id }) => {
      await cache.invalidateQueries()
      toast.success({ title: t("saved") })
      router.replace(isQuote ? routes.quote(id) : routes.invoice(id))
    },
  })

  const save = (
    <ActionButton type="submit" form="document" pending={action.pending}>
      {t("save")}
    </ActionButton>
  )
  const back = (
    document
      ? isQuote
        ? routes.quote(document.id)
        : routes.invoice(document.id)
      : isQuote
        ? routes.quotes
        : routes.invoices
  ) as Route

  return (
    <form
      id="document"
      noValidate
      onSubmit={action.submit}
      className="contents"
    >
      <PageHeader
        back={<BackLink href={back} />}
        title={t(`${document ? "edit" : "new"}.${kind}`)}
        actions={<div className="max-md:hidden">{save}</div>}
      />

      <div className="grid items-start gap-4 max-md:pb-16 md:gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 md:gap-6 lg:col-span-2">
          <Section title={t("customer")}>
            <FormField
              control={control}
              name="customerId"
              label={t("customerLabel")}
            >
              {(field) => (
                <SearchSelect
                  {...field}
                  placeholder={t("customerPlaceholder")}
                  options={(customers.data ?? []).map(
                    ({ id, name, phone }) => ({
                      value: id,
                      label: name,
                      note: phone,
                    }),
                  )}
                />
              )}
            </FormField>
          </Section>

          <LinesField form={form} currency={currency} withOptional={isQuote} />

          <Section title={t("noteTitle")}>
            <FormField
              control={control}
              name="note"
              label={t("note")}
              description={t("noteHelp")}
              optional
            >
              {(field) => <Textarea {...field} />}
            </FormField>
          </Section>
        </div>

        <Section title={t("totals")} className="lg:sticky lg:top-22">
          <div className="flex flex-col gap-4">
            <FormField control={control} name="discount" label={t("discount")}>
              {(field) => <AmountInput {...field} unit="%" />}
            </FormField>
            {isQuote && (
              <FormField
                control={control}
                name="deposit"
                label={t("deposit")}
                description={t("depositHelp")}
              >
                {(field) => <AmountInput {...field} unit="%" />}
              </FormField>
            )}
            <FormField
              control={control}
              name="days"
              label={t(isQuote ? "quoteDays" : "invoiceDays")}
            >
              {(field) => <AmountInput {...field} decimals={0} />}
            </FormField>
            <div className="border-t pt-4">
              <TotalsList
                lines={lines.map((line) => ({
                  ...line,
                  quantity: line.quantity || 0,
                  price: line.price || 0,
                }))}
                discount={discount || 0}
                deposit={deposit || 0}
                taxRate={taxRate}
                currency={currency}
              />
            </div>
            <FormError message={action.error} />
          </div>
        </Section>
      </div>

      <ActionBar>{save}</ActionBar>
    </form>
  )
}

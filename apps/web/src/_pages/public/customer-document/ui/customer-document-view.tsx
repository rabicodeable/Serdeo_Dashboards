"use client"

import { type CustomerDocument } from "@serdeo/contracts/billing"
import { documentTotals } from "@serdeo/domain/document"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Skeleton } from "@serdeo/ui/components/skeleton"
import { Notice } from "@serdeo/ui/patterns/notice"
import { customerDocumentQuery, DocumentPaper } from "@/entities/billing"
import { useFormat } from "@/shared/format"
import { LoadError } from "@/shared/ui"
import { AnswerQuote } from "./answer-quote"
import { PayButton } from "./pay-button"

export function CustomerDocumentView({
  token,
  paymentFailed,
}: {
  token: string
  paymentFailed: boolean
}) {
  const query = useQuery(customerDocumentQuery(token))

  if (query.data) {
    return (
      <Loaded
        token={token}
        document={query.data}
        paymentFailed={paymentFailed}
      />
    )
  }
  return query.isError ? (
    <LoadError query={query} />
  ) : (
    <Skeleton className="h-150 rounded-xl" />
  )
}

/** What has to be paid now: the balance of an invoice, or the deposit of a quote. */
const toPay = (document: CustomerDocument) =>
  document.kind === "invoice"
    ? document.balance
    : document.depositDue
      ? documentTotals(document.lines, {
          discount: document.discount,
          tax: document.taxRate,
          deposit: document.deposit,
        }).deposit
      : 0

const noticeOf = (document: CustomerDocument) => {
  if (document.status === "approved") return "approved"
  if (document.status === "changes") return "changes"
  if (document.status === "declined") return "declined"
  if (document.status === "expired") return "expired"
  if (document.status === "paid") return "paid"
  if (document.status === "void") return "void"
  return null
}

function Loaded({
  token,
  document,
  paymentFailed,
}: {
  token: string
  document: CustomerDocument
  paymentFailed: boolean
}) {
  const t = useTranslations("billing")
  const format = useFormat()
  const [chosen, setChosen] = useState<string[]>([])
  const { status, currency, business } = document
  const notice = noticeOf(document)
  const due = toPay(document)
  const canAnswer = status === "sent" || status === "viewed"

  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight md:text-2xl rtl:tracking-normal print:hidden">
        {t(`public.${document.kind}Heading`, { business: business.name })}
      </h1>

      {notice && (
        <Notice
          tone={
            notice === "approved" || notice === "paid" ? "success" : "warning"
          }
          title={t(`public.${notice}.title`)}
        >
          {t(`public.${notice}.text`, { phone: business.phone })}
        </Notice>
      )}
      {paymentFailed && due > 0 && (
        <Notice tone="error" title={t("public.failed.title")}>
          {t("public.failed.text")}
        </Notice>
      )}
      {due > 0 && (
        <PayButton
          token={token}
          label={t(
            document.kind === "quote" ? "public.payDeposit" : "public.pay",
            {
              amount: format.money(due, currency),
            },
          )}
        />
      )}

      <DocumentPaper
        document={document}
        chosen={canAnswer ? chosen : undefined}
        onChoose={canAnswer ? setChosen : undefined}
      />

      {canAnswer && <AnswerQuote token={token} chosen={chosen} />}
    </>
  )
}

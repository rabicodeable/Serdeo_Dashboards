"use client"

import { type Integrations } from "@serdeo/contracts/operations"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { toast } from "@serdeo/ui/components/toast"
import { SuccessIcon } from "@serdeo/ui/icons"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { DetailsList } from "@serdeo/ui/patterns/details-list"
import { Dots } from "@serdeo/ui/patterns/dots"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { Section } from "@serdeo/ui/patterns/section"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { DashboardSkeleton, LoadError } from "@/shared/ui"
import { integrationsQuery, retryMessage } from "../api/integrations"

export function IntegrationsView() {
  const t = useTranslations("admin.integrations")
  const format = useFormat()
  const query = useQuery(integrationsQuery)

  if (query.isError && !query.data) return <LoadError query={query} />
  if (!query.data) return <DashboardSkeleton />
  const { providers, failed } = query.data

  return (
    <>
      <PageHeader title={t("title")} description={t("text")} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {providers.map(({ id, connected, problems, last }) => (
          <Section
            key={id}
            title={t(`provider.${id}`)}
            action={
              <StatusBadge tone={problems ? "amber" : "green"}>
                {t(problems ? "attention" : "fine")}
              </StatusBadge>
            }
          >
            <DetailsList
              items={[
                { label: t("connected"), value: format.number(connected) },
                { label: t("problems"), value: format.number(problems) },
                { label: t("last"), value: format.moment(last) },
              ]}
            />
          </Section>
        ))}
      </div>
      <Section title={t("failed")}>
        {failed.length ? (
          <ul className="-my-3 divide-y">
            {failed.map((message) => (
              <FailedMessage key={message.id} message={message} />
            ))}
          </ul>
        ) : (
          <StateMessage
            icon={SuccessIcon}
            title={t("failedEmpty")}
            description={t("failedHelp")}
          />
        )}
      </Section>
    </>
  )
}

function FailedMessage({
  message: { id, provider, event, business, tries, error, at },
}: {
  message: Integrations["failed"][number]
}) {
  const t = useTranslations("admin.integrations")
  const can = useCan()
  const format = useFormat()
  const cache = useQueryClient()

  const retry = useAction({
    mutationFn: () => retryMessage(id),
    onSuccess: () => {
      toast.success({ title: t("retried") })
      return cache.invalidateQueries({ queryKey: integrationsQuery.queryKey })
    },
  })

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-medium">{t(`error.${error}`)}</p>
        <p className="text-[0.8125rem] text-muted-foreground">
          <Dots
            items={[
              t(`provider.${provider}`),
              format.name(business.name),
              t("tries", { count: tries }),
              format.moment(at),
            ]}
          />
        </p>
        <code dir="ltr" className="text-xs text-muted-foreground">
          {event}
        </code>
      </div>
      {can("platform.health.manage") && (
        <ActionButton
          variant="outline"
          pending={retry.isPending}
          onClick={() => retry.mutate()}
        >
          {t("retry")}
        </ActionButton>
      )}
    </li>
  )
}

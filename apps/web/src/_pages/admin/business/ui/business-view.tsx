"use client"

import { type BusinessDetails } from "@serdeo/contracts/platform"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { Dots } from "@serdeo/ui/patterns/dots"
import { DetailsList } from "@serdeo/ui/patterns/details-list"
import { Meter } from "@serdeo/ui/patterns/meter"
import { PageHeader } from "@serdeo/ui/patterns/page-header"
import { Section } from "@serdeo/ui/patterns/section"
import { Timeline } from "@serdeo/ui/patterns/timeline"
import {
  businessQueries,
  BusinessStatusBadge,
  changeBusiness,
  useStoreBusiness,
} from "@/entities/business"
import { BusinessMenu, ChangeBusiness } from "@/features/change-business"
import { useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"
import { BackLink, DashboardSkeleton, LoadError, StaffNotes } from "@/shared/ui"

export function BusinessView({ id }: { id: string }) {
  const query = useQuery(businessQueries.details(id))

  if (query.data) return <LoadedBusiness business={query.data} />
  return query.isError ? <LoadError query={query} /> : <DashboardSkeleton />
}

function LoadedBusiness({ business }: { business: BusinessDetails }) {
  const t = useTranslations("platform")
  const format = useFormat()
  const tActions = useTranslations("admin.actions")
  const can = useCan()
  const note = useAction({
    mutationFn: (text: string) =>
      changeBusiness(business.id, "notes", { text }),
    onSuccess: useStoreBusiness(),
  })
  const { assistant } = business

  return (
    <>
      <PageHeader
        back={<BackLink href={routes.businesses} />}
        title={format.name(business.name)}
        badge={<BusinessStatusBadge status={business.status} />}
        description={
          <Dots
            items={[
              t(`plan.${business.plan}`),
              format.country(business.country),
            ]}
          />
        }
        actions={
          <>
            <ChangeBusiness business={business} />
            <BusinessMenu business={business} />
          </>
        }
      />

      <div className="grid items-start gap-4 md:gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 md:gap-6 lg:col-span-2">
          <Section title={t("business.usage")}>
            <div className="flex flex-col gap-6">
              <Meter
                label={t("business.assistant")}
                value={assistant.used}
                max={assistant.limit}
                note={
                  assistant.limit
                    ? t("business.assistantUsed", assistant)
                    : t("business.noAssistant")
                }
              />
              <DetailsList
                items={[
                  {
                    label: t("business.whatsapp"),
                    value: t(`business.whatsappStatus.${business.whatsapp}`),
                  },
                  {
                    label: t("business.jobs"),
                    value: format.number(business.jobs),
                  },
                  {
                    label: t("business.customers"),
                    value: format.number(business.customers),
                  },
                ]}
              />
            </div>
          </Section>

          <StaffNotes
            notes={business.notes}
            texts={{
              title: tActions("notes"),
              help: tActions("notesHelp"),
              write: tActions("writeNote"),
              save: tActions("saveNote"),
            }}
            onAdd={
              can("platform.business.manage") ? note.mutateAsync : undefined
            }
          />

          <Section title={t("business.history")}>
            <Timeline
              items={business.events.map(({ id, type, by, at, reason }) => ({
                id,
                title: t(`business.events.${type}`),
                note: (
                  <>
                    <Dots items={[format.moment(at), by]} />
                    {reason && (
                      <span dir="auto" className="block text-foreground">
                        {t("business.reason", { reason })}
                      </span>
                    )}
                  </>
                ),
              }))}
            />
          </Section>
        </div>

        <div className="flex flex-col gap-4 max-lg:order-first md:gap-6">
          <Section title={t("business.account")}>
            <DetailsList
              items={[
                { label: t("business.owner"), value: business.owner },
                { label: t("business.email"), value: business.email },
                {
                  label: t("business.phone"),
                  value: <bdi dir="ltr">{business.phone}</bdi>,
                },
                { label: t("business.place"), value: business.city },
                {
                  label: t("business.joined"),
                  value: format.date(business.joined),
                },
              ]}
            />
          </Section>
          <Section title={t("business.subscription")}>
            <DetailsList
              items={[
                {
                  label: t("business.plan"),
                  value: t(`plan.${business.plan}`),
                },
                {
                  label: t("business.price"),
                  value: format.money(business.price, business.currency),
                },
                {
                  label: t("business.trialEnds"),
                  value: business.trialEnds && format.date(business.trialEnds),
                },
              ]}
            />
          </Section>
        </div>
      </div>
    </>
  )
}

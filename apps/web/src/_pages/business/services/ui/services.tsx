"use client"

import {
  serviceViews,
  skills,
  type ServiceRecord,
} from "@serdeo/contracts/service"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { Switch } from "@serdeo/ui/components/switch"
import { toast } from "@serdeo/ui/components/toast"
import { AddIcon, ServicesIcon } from "@serdeo/ui/icons"
import {
  aboveRowLink,
  rowLink,
  type Column,
} from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { switchRecord, useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { servicesQuery } from "../api/services-query"
import { serviceParams } from "../model/params"
import { ServiceForm } from "./service-form"

export function Services() {
  const t = useTranslations("services")
  const can = useCan()("service.manage")
  const format = useFormat()
  const cache = useQueryClient()
  const [state, change] = useListState(serviceParams)
  const services = useQuery(servicesQuery(state))
  const [open, setOpen] = useState<ServiceRecord | "new">()

  const refresh = () => cache.invalidateQueries({ queryKey: ["services"] })
  const online = useAction({
    mutationFn: ({ id, online }: ServiceRecord) =>
      switchRecord("services", id, "online", !online),
    onSuccess: refresh,
  })
  const active = useAction({
    mutationFn: ({ id, active }: ServiceRecord) =>
      switchRecord("services", id, "active", !active),
    onSuccess: (_, service) => {
      setOpen(undefined)
      toast.success({
        title: t(service.active ? "archived" : "restored", {
          name: format.name(service.name),
        }),
      })
      return refresh()
    },
  })

  const create = can && (
    <Button onClick={() => setOpen("new")}>
      <AddIcon className="size-5" />
      {t("new")}
    </Button>
  )
  const name = (service: ServiceRecord) => (
    <button
      type="button"
      disabled={!can}
      onClick={() => setOpen(service)}
      className={rowLink}
    >
      {format.name(service.name)}
    </button>
  )
  const price = ({ priceType, price: amount, currency }: ServiceRecord) =>
    priceType === "quote"
      ? t("priceType.quote")
      : t(`priceText.${priceType}`, { price: format.money(amount, currency) })
  const onlineSwitch = (service: ServiceRecord) => (
    <Switch
      aria-label={t("onlineFor", { name: format.name(service.name) })}
      checked={service.online}
      disabled={!can || !service.active}
      onCheckedChange={() => online.mutate(service)}
      className={aboveRowLink}
    />
  )

  const columns: Column<ServiceRecord>[] = [
    { id: "name", header: t("columns.name"), sortable: true, cell: name },
    {
      id: "skill",
      header: t("columns.skill"),
      cell: ({ skill }) => t(`skill.${skill}`),
    },
    {
      id: "duration",
      header: t("columns.duration"),
      sortable: true,
      cell: ({ duration }) => t("minutes", { minutes: duration }),
    },
    {
      id: "price",
      header: t("columns.price"),
      sortable: true,
      cell: price,
    },
    { id: "online", header: t("columns.online"), cell: onlineSwitch },
  ]

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("text")}
        actions={create && <div className="max-md:hidden">{create}</div>}
      />
      <ListView
        query={services}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: serviceViews.map((view) => ({
            value: view,
            label: t(`views.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        filters={[
          {
            id: "skill",
            label: t("columns.skill"),
            values: state.skill,
            options: skills.map((skill) => ({
              value: skill,
              label: t(`skill.${skill}`),
            })),
          },
        ]}
        columns={columns}
        rowId={({ id }) => id}
        card={(service) => (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              {name(service)}
              <p className="text-[0.8125rem] text-muted-foreground">
                <Dots
                  items={[
                    price(service),
                    t("minutes", { minutes: service.duration }),
                  ]}
                />
              </p>
            </div>
            {onlineSwitch(service)}
          </div>
        )}
        empty={
          <StateMessage
            icon={ServicesIcon}
            title={t("empty")}
            description={t("emptyHelp")}
            action={create}
          />
        }
      />
      {create && <FloatingAction>{create}</FloatingAction>}

      <Dialog
        open={!!open}
        onOpenChange={(next) => !next && setOpen(undefined)}
      >
        <DialogContent className="sm:max-w-lg">
          {open && (
            <ServiceForm
              service={open === "new" ? undefined : open}
              onArchive={(service) => active.mutate(service)}
              onDone={() => setOpen(undefined)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

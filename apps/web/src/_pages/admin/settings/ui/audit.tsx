"use client"

import { auditTypes, type AuditEntry } from "@serdeo/contracts/staff"
import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { SecurityIcon } from "@serdeo/ui/icons"
import { type Column } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { auditQuery } from "../api/settings"
import { auditParams } from "../model/params"
import { SettingsHeader } from "./settings-header"

/** What the Serdeo team did. It can be read and searched, never changed. */
export function Audit() {
  const t = useTranslations("admin.audit")
  const tAdmin = useTranslations("admin")
  const format = useFormat()
  const [state, change] = useListState(auditParams)
  const entries = useQuery(auditQuery(state))

  const subject = ({ type, subject: about }: AuditEntry) =>
    type === "price-changed" ? format.country(about) : about

  const columns: Column<AuditEntry>[] = [
    {
      id: "type",
      header: t("what"),
      cell: ({ type }) => (
        <span className="font-semibold">{t(`type.${type}`)}</span>
      ),
    },
    {
      id: "subject",
      header: t("subject"),
      cell: (entry) => <bdi>{subject(entry)}</bdi>,
    },
    {
      id: "reason",
      header: tAdmin("reasonColumn"),
      cell: ({ reason }) => (
        <bdi className="block max-w-xs whitespace-normal">{reason || "–"}</bdi>
      ),
    },
    { id: "by", header: t("who"), cell: ({ by }) => by },
    {
      id: "at",
      header: t("when"),
      sortable: true,
      cell: ({ at }) => format.moment(at),
    },
  ]

  return (
    <>
      <SettingsHeader />
      <ListView
        query={entries}
        state={state}
        onChange={change}
        searchPlaceholder={t("search")}
        filters={[
          {
            id: "type",
            label: t("what"),
            values: state.type,
            options: auditTypes.map((type) => ({
              value: type,
              label: t(`type.${type}`),
            })),
          },
        ]}
        columns={columns}
        rowId={({ id }) => id}
        card={(entry) => (
          <div>
            <p className="font-semibold">{t(`type.${entry.type}`)}</p>
            <p>
              <Dots items={[subject(entry), entry.reason]} />
            </p>
            <p className="text-[0.8125rem] text-muted-foreground">
              <Dots items={[entry.by, format.moment(entry.at)]} />
            </p>
          </div>
        )}
        empty={
          <StateMessage
            icon={SecurityIcon}
            title={t("empty")}
            description={t("emptyHelp")}
          />
        }
      />
    </>
  )
}

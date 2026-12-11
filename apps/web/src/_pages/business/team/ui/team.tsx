"use client"

import { memberViews, type Member } from "@serdeo/contracts/team"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { toast } from "@serdeo/ui/components/toast"
import { AddIcon, TeamIcon } from "@serdeo/ui/icons"
import { rowLink, type Column } from "@serdeo/ui/patterns/data-table"
import { Dots } from "@serdeo/ui/patterns/dots"
import { FloatingAction, PageHeader } from "@serdeo/ui/patterns/page-header"
import { Avatar } from "@serdeo/ui/patterns/person"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { switchRecord, useAction } from "@/shared/api"
import { useCan } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { ListView, useListState } from "@/shared/list"
import { teamQuery } from "../api/team-query"
import { teamParams } from "../model/params"
import { MemberForm } from "./member-form"

export function Team() {
  const t = useTranslations("team")
  const tSkill = useTranslations("services.skill")
  const can = useCan()("team.manage")
  const format = useFormat()
  const cache = useQueryClient()
  const [state, change] = useListState(teamParams)
  const team = useQuery(teamQuery(state))
  const [open, setOpen] = useState<Member | "new">()
  const close = () => setOpen(undefined)

  const active = useAction({
    mutationFn: ({ id, active }: Member) =>
      switchRecord("team", id, "active", !active),
    onSuccess: (_, member) => {
      close()
      toast.success({
        title: t(member.active ? "stopped" : "restored", { name: member.name }),
      })
      return cache.invalidateQueries()
    },
  })

  const create = can && (
    <Button onClick={() => setOpen("new")}>
      <AddIcon className="size-5" />
      {t("new")}
    </Button>
  )
  const person = (member: Member) => (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar name={member.name} />
      <span className="min-w-0">
        <button
          type="button"
          disabled={!can}
          onClick={() => setOpen(member)}
          className={rowLink}
        >
          {member.name}
        </button>
        <span className="block truncate text-[0.8125rem] text-muted-foreground">
          <bdi dir="ltr">{member.phone}</bdi>
        </span>
      </span>
    </span>
  )
  const skillNames = ({ skills }: Member) => (
    <Dots items={skills.map((skill) => tSkill(skill))} />
  )

  const columns: Column<Member>[] = [
    { id: "name", header: t("columns.name"), sortable: true, cell: person },
    { id: "skills", header: t("columns.skills"), cell: skillNames },
    {
      id: "days",
      header: t("columns.days"),
      cell: ({ hours }) =>
        t("days", { count: hours.filter((day) => day.open).length }),
    },
    {
      id: "off",
      header: t("columns.off"),
      wide: true,
      cell: ({ daysOff }) => (daysOff[0] ? format.date(daysOff[0]) : "–"),
    },
    {
      id: "upcoming",
      header: t("columns.upcoming"),
      sortable: true,
      align: "end",
      cell: ({ upcoming }) => format.number(upcoming),
    },
  ]

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("text")}
        actions={create && <div className="max-md:hidden">{create}</div>}
      />
      <ListView
        query={team}
        state={state}
        onChange={change}
        views={{
          label: t("views.label"),
          options: memberViews.map((view) => ({
            value: view,
            label: t(`views.${view}`),
          })),
        }}
        searchPlaceholder={t("search")}
        columns={columns}
        rowId={({ id }) => id}
        card={(member) => (
          <div className="flex items-center justify-between gap-3">
            {person(member)}
            <span className="shrink-0 text-[0.8125rem] text-muted-foreground">
              {t("jobs", { count: member.upcoming })}
            </span>
          </div>
        )}
        empty={
          <StateMessage
            icon={TeamIcon}
            title={t("empty")}
            description={t("emptyHelp")}
            action={create}
          />
        }
      />
      {create && <FloatingAction>{create}</FloatingAction>}

      <Dialog open={!!open} onOpenChange={(next) => !next && close()}>
        <DialogContent className="sm:max-w-xl">
          {open && (
            <MemberForm
              member={open === "new" ? undefined : open}
              onSwitch={(member) => active.mutate(member)}
              onDone={close}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

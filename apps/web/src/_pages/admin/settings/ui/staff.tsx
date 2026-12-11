"use client"

import { type StaffMember } from "@serdeo/contracts/staff"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@serdeo/ui/components/button"
import { Card } from "@serdeo/ui/components/card"
import { Dialog, DialogContent } from "@serdeo/ui/components/dialog"
import { toast } from "@serdeo/ui/components/toast"
import { AddIcon, LockIcon, SecurityIcon, SuccessIcon } from "@serdeo/ui/icons"
import { ActionMenu } from "@serdeo/ui/patterns/action-menu"
import { ConfirmDialog } from "@serdeo/ui/patterns/confirm-dialog"
import { DataTable, type Column } from "@serdeo/ui/patterns/data-table"
import { Person } from "@serdeo/ui/patterns/person"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { switchRecord, useAction } from "@/shared/api"
import { useCan, useSession } from "@/shared/auth"
import { useFormat } from "@/shared/format"
import { FormSkeleton, LoadError } from "@/shared/ui"
import { resetTwoStep, staffQuery } from "../api/settings"
import { SettingsHeader } from "./settings-header"
import { StaffForm } from "./staff-form"

export function Staff() {
  const t = useTranslations("admin.staff")
  const can = useCan()("platform.settings.manage")
  const { user } = useSession()
  const format = useFormat()
  const cache = useQueryClient()
  const staff = useQuery(staffQuery)
  const [adding, setAdding] = useState(false)
  const [open, setOpen] = useState(false)
  // Stays while the window closes, so the words do not change
  const [asked, setAsked] = useState<StaffMember>()
  const [what, setWhat] = useState<"reset" | "turnOff">("reset")

  const read = () => cache.invalidateQueries({ queryKey: staffQuery.queryKey })
  const access = useAction({
    mutationFn: ({ id, active }: StaffMember) =>
      switchRecord("platform/staff", id, "active", !active),
    onSuccess: () => {
      toast.success({ title: t("changed") })
      return read()
    },
  })
  const reset = useAction({
    mutationFn: ({ id }: StaffMember) => resetTwoStep(id),
    onSuccess: () => {
      toast.success({ title: t("resetDone") })
      return read()
    },
  })
  const ask = (member: StaffMember, next: typeof what) => {
    setAsked(member)
    setWhat(next)
    setOpen(true)
  }

  const isMe = ({ email }: StaffMember) => email === user.email
  const person = (member: StaffMember) => (
    <Person
      name={isMe(member) ? `${member.name} (${t("you")})` : member.name}
      note={<bdi>{member.email}</bdi>}
    />
  )
  const status = ({ active }: StaffMember) => (
    <StatusBadge tone={active ? "green" : "neutral"}>
      {t(active ? "active" : "off")}
    </StatusBadge>
  )
  // Nobody locks themselves out
  const menu = (member: StaffMember) =>
    can &&
    !isMe(member) && (
      <ActionMenu
        actions={[
          member.twoStep && {
            label: t("reset"),
            icon: SecurityIcon,
            onSelect: () => ask(member, "reset"),
          },
          member.active
            ? {
                label: t("turnOff"),
                icon: LockIcon,
                destructive: true,
                onSelect: () => ask(member, "turnOff"),
              }
            : {
                label: t("turnOn"),
                icon: SuccessIcon,
                onSelect: () => access.mutate(member),
              },
        ]}
      />
    )

  const columns: Column<StaffMember>[] = [
    { id: "name", header: t("name"), cell: person },
    {
      id: "twoStep",
      header: t("twoStep"),
      cell: ({ twoStep }) => t(twoStep ? "twoStepOn" : "twoStepOff"),
    },
    {
      id: "lastSeen",
      header: t("lastSeen"),
      cell: ({ lastSeen }) => (lastSeen ? format.moment(lastSeen) : t("never")),
    },
    {
      id: "status",
      header: t("status"),
      cell: (member) => (
        <span className="flex items-center justify-between gap-2">
          {status(member)}
          {menu(member)}
        </span>
      ),
    },
  ]

  return (
    <>
      <SettingsHeader
        action={
          can && (
            <Button onClick={() => setAdding(true)}>
              <AddIcon className="size-5" />
              {t("add")}
            </Button>
          )
        }
      />
      {staff.data ? (
        <Card className="gap-0 overflow-hidden py-0 max-md:-mx-4 max-md:rounded-none max-md:ring-0">
          <DataTable
            rows={staff.data}
            columns={columns}
            rowId={({ id }) => id}
            card={(member) => (
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">{person(member)}</div>
                {status(member)}
                {menu(member)}
              </div>
            )}
          />
        </Card>
      ) : staff.isError ? (
        <LoadError query={staff} />
      ) : (
        <FormSkeleton />
      )}
      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent>
          <StaffForm onDone={() => setAdding(false)} />
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t(`${what}Title`, { name: asked?.name ?? "" })}
        description={t(`${what}Text`)}
        confirmLabel={t(what)}
        destructive
        onConfirm={async () => {
          if (asked) {
            await (what === "reset" ? reset : access).mutateAsync(asked)
          }
        }}
      />
    </>
  )
}

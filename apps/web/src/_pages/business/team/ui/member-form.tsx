"use client"

import { skills } from "@serdeo/contracts/service"
import { memberInput, type Member } from "@serdeo/contracts/team"
import { useQueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import { Input } from "@serdeo/ui/components/input"
import { toast } from "@serdeo/ui/components/toast"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { MultiChips } from "@serdeo/ui/patterns/multi-chips"
import { saveRecord } from "@/shared/api"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { DayListInput, WeekHoursInput } from "@/shared/schedule"

/** Monday to Friday, eight to six. */
const usualHours = Array.from({ length: 7 }, (_, day) => ({
  open: day > 0 && day < 6,
  from: 480,
  to: 1080,
}))

export function MemberForm({
  member,
  onSwitch,
  onDone,
}: {
  member?: Member
  onSwitch: (member: Member) => void
  onDone: () => void
}) {
  const t = useTranslations("team")
  const tSkill = useTranslations("services.skill")
  const cache = useQueryClient()

  const form = useAppForm(memberInput, {
    name: member?.name ?? "",
    phone: member?.phone ?? "",
    email: member?.email ?? "",
    skills: member?.skills ?? [],
    hours: member?.hours ?? usualHours,
    daysOff: member?.daysOff ?? [],
  })
  const { control } = form
  const action = useFormAction(form, {
    send: (input) => saveRecord("team", input, member?.id),
    onSuccess: (_, { name }) => {
      // New hours change the free times everywhere
      void cache.invalidateQueries()
      toast.success({ title: t("form.saved", { name }) })
      onDone()
    },
  })

  return (
    <FormWindow
      title={member?.name ?? t("new")}
      description={t("form.text")}
      submitLabel={t("form.save")}
      action={action}
      onCancel={onDone}
    >
      <FormField control={control} name="name" label={t("form.name")}>
        {(field) => <Input autoComplete="off" {...field} />}
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField control={control} name="phone" label={t("form.phone")}>
          {(field) => (
            <Input type="tel" dir="ltr" autoComplete="off" {...field} />
          )}
        </FormField>
        <FormField
          control={control}
          name="email"
          label={t("form.email")}
          optional
        >
          {(field) => (
            <Input type="email" dir="ltr" autoComplete="off" {...field} />
          )}
        </FormField>
      </div>
      <FormField
        control={control}
        name="skills"
        label={t("columns.skills")}
        description={t("form.skillsHelp")}
      >
        {(field) => (
          <MultiChips
            {...field}
            options={skills.map((skill) => ({
              value: skill,
              label: tSkill(skill),
            }))}
          />
        )}
      </FormField>
      <FormField control={control} name="hours" label={t("form.hours")}>
        {({ id, value, onChange }) => (
          <WeekHoursInput id={id} value={value} onChange={onChange} />
        )}
      </FormField>
      <FormField
        control={control}
        name="daysOff"
        label={t("form.daysOff")}
        optional
      >
        {({ id, value, onChange }) => (
          <DayListInput id={id} value={value} onChange={onChange} />
        )}
      </FormField>
      {member && (
        <div className="flex items-center justify-between gap-4 border-t pt-4">
          <p className="text-[0.8125rem] text-muted-foreground">
            {t(member.active ? "form.stopHelp" : "form.restoreHelp")}
          </p>
          <Button variant="outline" onClick={() => onSwitch(member)}>
            {t(member.active ? "form.stop" : "form.restore")}
          </Button>
        </div>
      )}
    </FormWindow>
  )
}

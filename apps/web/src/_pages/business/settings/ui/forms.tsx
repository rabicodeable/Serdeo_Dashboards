"use client"

import { type Settings } from "@serdeo/contracts/settings"
import { useTranslations } from "next-intl"
import { Controller } from "react-hook-form"

import { Input } from "@serdeo/ui/components/input"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SwitchRow } from "@serdeo/ui/patterns/switch-row"
import { DayListInput, WeekHoursInput } from "@/shared/schedule"
import { SettingsForm } from "./settings-form"

type Props = { settings: Settings }

export function ProfileForm({ settings: { profile } }: Props) {
  const t = useTranslations("settings.profile")

  return (
    <SettingsForm form="profile" values={profile}>
      {(control) => (
        <>
          <FormField control={control} name="name" label={t("name")}>
            {(field) => <Input autoComplete="organization" {...field} />}
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField control={control} name="phone" label={t("phone")}>
              {(field) => (
                <Input type="tel" dir="ltr" autoComplete="tel" {...field} />
              )}
            </FormField>
            <FormField control={control} name="email" label={t("email")}>
              {(field) => (
                <Input type="email" dir="ltr" autoComplete="email" {...field} />
              )}
            </FormField>
          </div>
          <FormField control={control} name="address" label={t("address")}>
            {(field) => <Input autoComplete="street-address" {...field} />}
          </FormField>
          <FormField
            control={control}
            name="taxNumber"
            label={t("taxNumber")}
            description={t("taxNumberHelp")}
          >
            {(field) => <Input dir="ltr" autoComplete="off" {...field} />}
          </FormField>
        </>
      )}
    </SettingsForm>
  )
}

export function HoursForm({ settings: { hours } }: Props) {
  const t = useTranslations("settings.hours")

  return (
    <SettingsForm form="hours" values={hours}>
      {(control) => (
        <>
          <FormField
            control={control}
            name="hours"
            label={t("week")}
            description={t("weekHelp")}
          >
            {({ id, value, onChange }) => (
              <WeekHoursInput id={id} value={value} onChange={onChange} />
            )}
          </FormField>
          <FormField
            control={control}
            name="holidays"
            label={t("holidays")}
            description={t("holidaysHelp")}
            optional
          >
            {({ id, value, onChange }) => (
              <DayListInput id={id} value={value} onChange={onChange} />
            )}
          </FormField>
        </>
      )}
    </SettingsForm>
  )
}

export function BookingForm({ settings: { booking } }: Props) {
  const t = useTranslations("settings.booking")

  return (
    <SettingsForm form="booking" values={booking}>
      {(control) => (
        <>
          <Controller
            control={control}
            name="autoConfirm"
            render={({ field }) => (
              <SwitchRow
                title={t("autoConfirm")}
                text={t("autoConfirmHelp")}
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />
          {(["noticeHours", "daysAhead", "cancelHours"] as const).map(
            (name) => (
              <FormField
                key={name}
                control={control}
                name={name}
                label={t(name)}
                description={t(`${name}Help`)}
              >
                {(field) => <AmountInput {...field} decimals={0} />}
              </FormField>
            ),
          )}
        </>
      )}
    </SettingsForm>
  )
}

export function DocumentsForm({ settings: { documents } }: Props) {
  const t = useTranslations("settings.documents")

  return (
    <SettingsForm form="documents" values={documents}>
      {(control) => (
        <>
          <FormField
            control={control}
            name="taxRate"
            label={t("taxRate")}
            description={t("taxRateHelp")}
          >
            {(field) => <AmountInput {...field} unit="%" />}
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={control}
              name="quoteDays"
              label={t("quoteDays")}
            >
              {(field) => <AmountInput {...field} decimals={0} />}
            </FormField>
            <FormField
              control={control}
              name="invoiceDays"
              label={t("invoiceDays")}
            >
              {(field) => <AmountInput {...field} decimals={0} />}
            </FormField>
          </div>
        </>
      )}
    </SettingsForm>
  )
}

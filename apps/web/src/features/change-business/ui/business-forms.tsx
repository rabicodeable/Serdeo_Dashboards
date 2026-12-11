"use client"

import {
  businessForms,
  plans,
  viewAsInput,
  type BusinessDetails,
  type BusinessForm,
} from "@serdeo/contracts/platform"
import { useTranslations } from "next-intl"
import {
  type Control,
  type DefaultValues,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"
import { type z } from "zod"

import { Textarea } from "@serdeo/ui/components/textarea"
import { toast } from "@serdeo/ui/components/toast"
import { AmountInput } from "@serdeo/ui/patterns/amount-input"
import { CodeInput } from "@serdeo/ui/patterns/code-input"
import { FormField } from "@serdeo/ui/patterns/form-field"
import { SelectInput } from "@serdeo/ui/patterns/select-input"
import {
  changeBusiness,
  useStoreBusiness,
  viewAsOwner,
} from "@/entities/business"
import { FormWindow, useAppForm, useFormAction } from "@/shared/form"
import { useFormat } from "@/shared/format"
import { routes } from "@/shared/routes"

type Props = { business: BusinessDetails; onDone: () => void }
type WithReason = FieldValues & { reason: string }

/** Every change asks for a reason. Only the other field is different. */
function Reason<Input extends WithReason, Output>({
  control,
}: {
  control: Control<Input, unknown, Output>
}) {
  const t = useTranslations("admin")

  return (
    <FormField
      control={control}
      name={"reason" as FieldPath<Input>}
      label={t("reason")}
    >
      {(field) => <Textarea dir="auto" className="min-h-20" {...field} />}
    </FormField>
  )
}

function useBusinessForm<Input extends WithReason, Output>(
  kind: BusinessForm,
  schema: z.ZodType<Output, Input>,
  values: DefaultValues<Input>,
  { business, onDone }: Props,
) {
  const t = useTranslations(`admin.actions.${kind}`)
  const format = useFormat()
  const store = useStoreBusiness()
  const form = useAppForm(schema, values)
  const action = useFormAction(form, {
    send: (input) => changeBusiness(business.id, kind, input),
    onSuccess: (updated) => {
      void store(updated)
      toast.success({ title: t("done") })
      onDone()
    },
  })

  return {
    label: t("field"),
    control: form.control,
    frame: {
      title: t("title", { name: format.name(business.name) }),
      description: t("text"),
      submitLabel: t("submit"),
      action,
      onCancel: onDone,
    },
  }
}

export function PlanForm(props: Props) {
  const tPlan = useTranslations("platform.plan")
  const { label, control, frame } = useBusinessForm(
    "plan",
    businessForms.plan,
    { reason: "" },
    props,
  )

  return (
    <FormWindow {...frame}>
      <FormField control={control} name="plan" label={label}>
        {({ value = "", ...field }) => (
          <SelectInput
            {...field}
            value={value}
            options={plans
              .filter((plan) => plan !== props.business.plan)
              .map((plan) => ({ value: plan, label: tPlan(plan) }))}
          />
        )}
      </FormField>
      <Reason control={control} />
    </FormWindow>
  )
}

export function TrialForm(props: Props) {
  const { label, control, frame } = useBusinessForm(
    "trial",
    businessForms.trial,
    { days: 7, reason: "" },
    props,
  )

  return (
    <FormWindow {...frame}>
      <FormField control={control} name="days" label={label}>
        {(field) => <AmountInput {...field} decimals={0} />}
      </FormField>
      <Reason control={control} />
    </FormWindow>
  )
}

export function CreditsForm(props: Props) {
  const { label, control, frame } = useBusinessForm(
    "credits",
    businessForms.credits,
    { credits: 500, reason: "" },
    props,
  )

  return (
    <FormWindow {...frame}>
      <FormField control={control} name="credits" label={label}>
        {(field) => <AmountInput {...field} decimals={0} />}
      </FormField>
      <Reason control={control} />
    </FormWindow>
  )
}

export function ViewAsForm({ business, onDone }: Props) {
  const t = useTranslations("admin.actions.view")
  const format = useFormat()
  const form = useAppForm(viewAsInput, { reason: "", code: "" })
  const { control } = form
  const action = useFormAction(form, {
    send: (input) => viewAsOwner(business.id, input),
    fields: { "code-wrong": "code" },
    // A full page load, so nothing of the staff pages stays in memory
    onSuccess: () => window.location.assign(routes.dashboard),
  })

  return (
    <FormWindow
      title={t("title", { name: format.name(business.name) })}
      description={t("text")}
      submitLabel={t("submit")}
      action={action}
      onCancel={onDone}
    >
      <Reason control={control} />
      <FormField control={control} name="code" label={t("field")}>
        {(field) => <CodeInput {...field} />}
      </FormField>
    </FormWindow>
  )
}

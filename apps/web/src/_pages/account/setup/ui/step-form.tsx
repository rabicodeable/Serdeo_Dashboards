"use client"

import { setupForms, type Setup, type SetupStep } from "@serdeo/contracts/setup"
import { useTranslations } from "next-intl"
import { type ReactNode } from "react"
import { type DefaultValues, type UseFormReturn } from "react-hook-form"
import { type z } from "zod"

import { Button } from "@serdeo/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@serdeo/ui/components/card"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { FormError, useAppForm, useFormAction } from "@/shared/form"
import { saveStep } from "../api/setup-api"

export type StepProps = {
  setup: Setup
  back?: () => void
  skip?: () => void
  onSaved: (setup: Setup) => void
}

type Form<S extends SetupStep> = UseFormReturn<
  z.input<(typeof setupForms)[S]>,
  unknown,
  z.output<(typeof setupForms)[S]>
>

/** One step of the wizard: a card with its fields, and Back, Skip and Continue below. */
export function StepForm<S extends SetupStep>({
  step,
  values,
  back,
  skip,
  onSaved,
  children,
}: Omit<StepProps, "setup"> & {
  step: S
  values: DefaultValues<z.input<(typeof setupForms)[S]>>
  children: (form: Form<S>) => ReactNode
}) {
  const t = useTranslations("setup")
  // One schema per step. TypeScript cannot follow the step into the map by itself
  const schema = setupForms[step] as unknown as z.ZodType<
    z.output<(typeof setupForms)[S]>,
    z.input<(typeof setupForms)[S]>
  >
  const form: Form<S> = useAppForm(schema, values)
  const name: SetupStep = step
  const { submit, pending, error } = useFormAction(form, {
    send: (body) => saveStep(step, body),
    onSuccess: onSaved,
  })

  return (
    <form noValidate onSubmit={submit}>
      <Card className="pb-0">
        <CardHeader>
          <CardTitle className="text-lg">{t(`${name}.title`)}</CardTitle>
          <CardDescription>{t(`${name}.description`)}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {children(form)}
          <FormError message={error} />
        </CardContent>
        <CardFooter className="flex-wrap gap-2">
          {back && (
            <Button variant="outline" onClick={back}>
              {t("back")}
            </Button>
          )}
          <span className="flex-1" />
          {skip && (
            <Button variant="ghost" onClick={skip}>
              {t("skip")}
            </Button>
          )}
          <ActionButton type="submit" pending={pending}>
            {t("continue")}
          </ActionButton>
        </CardFooter>
      </Card>
    </form>
  )
}

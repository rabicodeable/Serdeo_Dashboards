"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useForm, type DefaultValues, type FieldValues } from "react-hook-form"
import { type z } from "zod"

import { describeIssue } from "./describe-issue"

/**
 * The one way to make a form. Checks with the same Zod schema as the API
 * and shows errors in the user's language, after leaving a field and then while typing.
 */
export function useAppForm<Input extends FieldValues, Output>(
  schema: z.ZodType<Output, Input>,
  defaultValues: DefaultValues<Input>,
) {
  const t = useTranslations("validation")

  return useForm<Input, unknown, Output>({
    resolver: zodResolver(schema, {
      error: (issue) => {
        const { key, values } = describeIssue(issue)
        return t(key, values as never)
      },
    }),
    defaultValues,
    mode: "onTouched",
    // An error moves what is below it. Not while a finger is on its way to a button there
    delayError: 250,
  })
}

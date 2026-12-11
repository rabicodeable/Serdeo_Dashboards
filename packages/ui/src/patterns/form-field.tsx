"use client"

import { type ReactNode } from "react"
import {
  Controller,
  type Control,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@serdeo/ui/components/field"
import { useUi } from "./ui-provider"

/** What any control needs to work inside a form. Input, SelectInput and DateInput accept it. */
export type FieldControl<
  T extends FieldValues = FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
> = ControllerRenderProps<T, N> & {
  id: string
  "aria-invalid": boolean
  "aria-describedby": string | undefined
  "aria-required": boolean
}

type FormFieldProps<T extends FieldValues, N extends FieldPath<T>, Output> = {
  control: Control<T, unknown, Output>
  name: N
  label: ReactNode
  description?: ReactNode
  optional?: boolean
  children: (field: FieldControl<T, N>) => ReactNode
}

/** Label, control, hint and error, linked for screen readers. The only way to place a field in a form. */
export function FormField<
  T extends FieldValues,
  N extends FieldPath<T>,
  Output,
>({
  control,
  name,
  label,
  description,
  optional = false,
  children,
}: FormFieldProps<T, N, Output>) {
  const { labels } = useUi()

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error, invalid } }) => {
        const id = `field-${name}`
        const noteId = `${id}-note`
        const note = error?.message ?? description

        return (
          <Field data-invalid={invalid}>
            <FieldLabel id={`${id}-label`} htmlFor={id}>
              {label}
              {optional && (
                <span className="font-normal text-muted-foreground">
                  ({labels.optional})
                </span>
              )}
            </FieldLabel>
            {children({
              ...field,
              id,
              "aria-invalid": invalid,
              "aria-describedby": note ? noteId : undefined,
              "aria-required": !optional,
            })}
            {error ? (
              <FieldError id={noteId}>{error.message}</FieldError>
            ) : (
              description && (
                <FieldDescription id={noteId}>{description}</FieldDescription>
              )
            )}
          </Field>
        )
      }}
    />
  )
}

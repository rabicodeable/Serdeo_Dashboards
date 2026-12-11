import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useForm } from "react-hook-form"
import { enUS } from "react-day-picker/locale"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Input } from "@serdeo/ui/components/input"
import { ActionButton } from "./action-button"
import { DateInput } from "./date-input"
import { FormField } from "./form-field"
import { SelectInput } from "./select-input"
import { UiProvider, type UiLabels } from "./ui-provider"

afterEach(cleanup)

// Every label is its own key, except the ones a test reads
const labels = new Proxy(
  {
    chooseOption: "Choose an option",
    chooseDate: "Choose a date",
    loading: "Loading",
  } as unknown as UiLabels,
  { get: (known, key) => Reflect.get(known, key) ?? String(key) },
)

const show = (ui: React.ReactNode) =>
  render(
    <UiProvider
      dir="ltr"
      calendarLocale={enUS}
      formatDate={(day) => `day ${day}`}
      labels={labels}
    >
      {ui}
    </UiProvider>,
  )

function NameForm() {
  const { control, handleSubmit } = useForm({ defaultValues: { name: "" } })
  return (
    <form onSubmit={(event) => void handleSubmit(() => undefined)(event)}>
      <FormField control={control} name="name" label="Name" description="Hint">
        {(field) => <Input {...field} />}
      </FormField>
    </form>
  )
}

describe("FormField", () => {
  it("links the label and the hint to the control", () => {
    show(<NameForm />)
    const input = screen.getByLabelText("Name")
    const note = document.getElementById(
      input.getAttribute("aria-describedby") ?? "",
    )
    expect(note?.textContent).toBe("Hint")
    expect(input.getAttribute("aria-invalid")).toBe("false")
  })
})

describe("SelectInput", () => {
  it("shows the label and returns the value", async () => {
    const onChange = vi.fn()
    show(
      <SelectInput
        aria-label="Service"
        value=""
        onChange={onChange}
        options={[
          { value: "leak", label: "Leak repair" },
          { value: "drain", label: "Drain cleaning" },
        ]}
      />,
    )
    const trigger = screen.getByRole("combobox")
    expect(trigger.textContent).toContain("Choose an option")

    await userEvent.click(trigger)
    await userEvent.click(
      await screen.findByRole("option", { name: "Drain cleaning" }),
    )
    expect(onChange).toHaveBeenCalledExactlyOnceWith("drain")
  })
})

describe("DateInput", () => {
  it("returns the chosen day and blocks days before the first one", async () => {
    const onChange = vi.fn()
    show(<DateInput value="2026-12-11" min="2026-12-10" onChange={onChange} />)

    await userEvent.click(screen.getByRole("button", { name: /2026-12-11/ }))
    const day = (n: number) =>
      screen.getByRole("button", {
        name: new RegExp(`December ${n}\\w*, 2026`),
      })

    expect(day(9).hasAttribute("disabled")).toBe(true)
    await userEvent.click(day(15))
    expect(onChange).toHaveBeenCalledExactlyOnceWith("2026-12-15")
  })
})

describe("ActionButton", () => {
  it("cannot be pressed while it is working", async () => {
    const onClick = vi.fn()
    show(
      <ActionButton pending disabled={false} onClick={onClick}>
        Save
      </ActionButton>,
    )
    await userEvent.click(screen.getByRole("button", { name: /Save/ }))
    expect(onClick).not.toHaveBeenCalled()
    expect(screen.getByLabelText("Loading")).toBeDefined()
  })
})

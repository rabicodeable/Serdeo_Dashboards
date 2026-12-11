import { cn } from "cn"

import { TickIcon } from "@serdeo/ui/marks"

/** Where something is in its life. `current` equal to the number of steps means all done. */
export function Stepper({
  steps,
  current,
  progressLabel,
}: {
  steps: string[]
  current: number
  /** For phones, where only the current step has words: "Step 4 of 6". */
  progressLabel: string
}) {
  const state = (index: number) =>
    index < current ? "done" : index === current ? "current" : "next"

  return (
    <div>
      <ol className="flex gap-1 sm:gap-0">
        {steps.map((step, index) => (
          <li
            key={step}
            data-state={state(index)}
            aria-current={index === current ? "step" : undefined}
            className={cn(
              "group relative flex-1 text-center text-[0.8125rem] text-muted-foreground",
              "max-sm:h-1.5 max-sm:rounded-full max-sm:bg-input max-sm:data-[state=current]:bg-primary max-sm:data-[state=done]:bg-primary",
              "sm:before:absolute sm:before:end-1/2 sm:before:top-2.75 sm:before:h-0.5 sm:before:w-full sm:before:bg-input sm:first:before:hidden sm:data-[state=current]:before:bg-primary sm:data-[state=done]:before:bg-primary",
            )}
          >
            <span className="relative z-1 mx-auto mb-2 hidden size-6 place-items-center rounded-full border-2 border-input bg-card group-data-[state=current]:border-primary group-data-[state=current]:ring-4 group-data-[state=current]:ring-accent group-data-[state=done]:border-primary group-data-[state=done]:bg-primary group-data-[state=done]:text-primary-foreground sm:grid">
              {index < current ? (
                <TickIcon className="size-3.5" />
              ) : (
                index === current && (
                  <span className="size-2 rounded-full bg-primary" />
                )
              )}
            </span>
            <span className="group-data-[state=current]:font-semibold group-data-[state=current]:text-foreground max-sm:sr-only">
              {step}
            </span>
          </li>
        ))}
      </ol>
      <p aria-hidden="true" className="mt-3 sm:hidden">
        <span className="font-semibold">
          {steps[Math.min(current, steps.length - 1)]}
        </span>{" "}
        <span className="text-muted-foreground">{progressLabel}</span>
      </p>
    </div>
  )
}

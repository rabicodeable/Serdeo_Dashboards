import { type ReactNode } from "react"

/** Facts as label and value pairs. Empty values are left out. */
export const DetailsList = ({
  items,
}: {
  items: { label: ReactNode; value: ReactNode }[]
}) => (
  <dl className="flex flex-col gap-3">
    {items
      .filter(({ value }) => value != null && value !== "")
      .map(({ label, value }, index) => (
        <div key={index} className="flex items-start justify-between gap-6">
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="min-w-0 text-end font-medium wrap-anywhere">
            {typeof value === "string" ? <bdi>{value}</bdi> : value}
          </dd>
        </div>
      ))}
  </dl>
)

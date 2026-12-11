import { type ReactNode } from "react"

export const Timeline = ({
  items,
}: {
  items: { id: string; title: ReactNode; note: ReactNode }[]
}) => (
  <ol className="flex flex-col">
    {items.map(({ id, title, note }) => (
      <li
        key={id}
        className="relative ps-6 pb-5 before:absolute before:start-1 before:top-1.5 before:size-2 before:rounded-full before:bg-primary not-last:after:absolute not-last:after:start-1.75 not-last:after:top-4.5 not-last:after:-bottom-0.5 not-last:after:w-px not-last:after:bg-input last:pb-0"
      >
        <p className="font-medium">{title}</p>
        <p className="text-[0.8125rem] text-muted-foreground">{note}</p>
      </li>
    ))}
  </ol>
)

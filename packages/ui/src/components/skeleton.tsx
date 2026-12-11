import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "animate-shimmer rounded-md bg-[linear-gradient(90deg,var(--secondary)_25%,var(--muted)_45%,var(--secondary)_65%)] bg-size-[300%_100%]",
        className,
      )}
      {...props}
    />
  )
}

export { Skeleton }

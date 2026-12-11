import { cn } from "cn"
import { type ComponentProps, type ReactNode } from "react"

export type IconProps = ComponentProps<"svg"> & {
  /** The solid style, for an active menu item. */
  filled?: boolean
}

export type Icon = (props: IconProps) => ReactNode

/** Decoration only: the button or text beside it carries the name. */
export const createIcon = (
  line: ReactNode,
  solid: ReactNode,
  { directional = false } = {},
): Icon =>
  function IconsaxIcon({ filled = false, className, ...props }) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={cn(
          "size-5 shrink-0",
          directional && "rtl:-scale-x-100",
          className,
        )}
        {...props}
      >
        {filled ? solid : line}
      </svg>
    )
  }

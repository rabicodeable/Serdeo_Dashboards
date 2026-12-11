import { Fragment, type ReactNode } from "react"

/**
 * Short facts in one line with a dot between them. Each fact keeps its own
 * direction, so a number and a date never mix in Arabic. Empty ones are left out.
 */
export const Dots = ({ items }: { items: ReactNode[] }) =>
  items
    .filter((item) => item != null && item !== "" && item !== false)
    .map((item, index) => (
      <Fragment key={index}>
        {index > 0 && " · "}
        <bdi>{item}</bdi>
      </Fragment>
    ))

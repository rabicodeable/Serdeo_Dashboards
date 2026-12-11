import { cn } from "cn"
import { type ReactNode } from "react"

import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@serdeo/ui/components/card"

/** One titled card on a details, settings or dashboard page. */
export const Section = ({
  title,
  action,
  className,
  children,
}: {
  title: ReactNode
  action?: ReactNode
  className?: string
  children: ReactNode
}) => (
  <Card className={cn("[--card-spacing:--spacing(5)]", className)}>
    <CardHeader>
      <CardTitle>{title}</CardTitle>
      {action && <CardAction>{action}</CardAction>}
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
)

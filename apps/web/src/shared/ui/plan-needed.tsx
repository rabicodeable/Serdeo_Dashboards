"use client"

import { type Feature } from "@serdeo/access/features"
import { type Route } from "next"
import { useTranslations } from "next-intl"

import { Card } from "@serdeo/ui/components/card"
import { LockIcon } from "@serdeo/ui/icons"
import { StateMessage } from "@serdeo/ui/patterns/state-message"
import { routes } from "@/shared/routes"
import { LinkButton } from "./link-button"

/** In place of something the plan does not include. The API refuses it too. */
export function PlanNeeded({ feature }: { feature: Feature }) {
  const t = useTranslations("plans")

  return (
    <Card className="py-0">
      <StateMessage
        icon={LockIcon}
        tone="locked"
        title={t(`${feature}.title`)}
        description={t(`${feature}.text`)}
        action={
          <LinkButton href={routes.settingsPlan as Route}>
            {t("seePlans")}
          </LinkButton>
        }
      />
    </Card>
  )
}

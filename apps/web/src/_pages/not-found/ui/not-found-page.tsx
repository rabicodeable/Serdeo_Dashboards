import Link from "next/link"
import { useTranslations } from "next-intl"

import { buttonVariants } from "@serdeo/ui/components/button"
import { MessagePage } from "@serdeo/ui/patterns/message-page"
import { routes } from "@/shared/routes"

export function NotFoundPage() {
  const t = useTranslations("common.notFound")

  return (
    <MessagePage
      title={t("title")}
      description={t("description")}
      action={
        <Link href={routes.home} className={buttonVariants()}>
          {t("action")}
        </Link>
      }
    />
  )
}

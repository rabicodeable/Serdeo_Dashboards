import { DownloadIcon } from "lucide-react"
import { connection } from "next/server"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"

import { Button } from "@serdeo/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@serdeo/ui/components/card"
import { LanguageSwitcher } from "@/features/switch-language"
import { VisitForm } from "./visit-form"

/** For the team only. It opens when COMPONENT_PAGE=1. */
export async function ComponentGalleryPage() {
  await connection()
  if (process.env.COMPONENT_PAGE !== "1") notFound()

  const t = await getTranslations("gallery")

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-muted-foreground">{t("description")}</p>
        </div>
        <LanguageSwitcher />
      </header>

      <Card>
        <CardHeader>
          <CardTitle>{t("buttons.title")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button>{t("buttons.save")}</Button>
          <Button variant="outline">
            <DownloadIcon />
            {t("buttons.export")}
          </Button>
          <Button variant="ghost">{t("buttons.cancel")}</Button>
          <Button variant="destructive">{t("buttons.delete")}</Button>
          <Button variant="outline" disabled>
            {t("buttons.unavailable")}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("form.title")}</CardTitle>
          <CardDescription>{t("form.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <VisitForm />
        </CardContent>
      </Card>
    </main>
  )
}

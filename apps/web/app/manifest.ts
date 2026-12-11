import { type MetadataRoute } from "next"
import { getTranslations } from "next-intl/server"

/** Lets people add Serdeo to the home screen and open it like an app. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const t = await getTranslations("common")

  return {
    name: t("appName"),
    short_name: t("appName"),
    description: t("tagline"),
    start_url: "/",
    display: "standalone",
    background_color: "#f6f8f8",
    theme_color: "#f6f8f8",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  }
}

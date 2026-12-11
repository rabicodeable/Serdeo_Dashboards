import "server-only"

import { type Metadata } from "next"
import { getTranslations } from "next-intl/server"

type Key = Parameters<Awaited<ReturnType<typeof getTranslations<never>>>>[0]

/** `export const generateMetadata = pageTitle("jobs.title")` */
export const pageTitle = (key: Key) => async (): Promise<Metadata> => ({
  title: (await getTranslations())(key),
})

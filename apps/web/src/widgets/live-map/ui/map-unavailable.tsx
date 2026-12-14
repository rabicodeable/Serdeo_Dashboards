import { useTranslations } from "next-intl"

import { GpsOffIcon } from "@serdeo/ui/icons"

/** Shown when the map cannot load. Everything around it keeps working. */
export function MapUnavailable() {
  const t = useTranslations("tracking.map")
  return (
    <div
      role="status"
      className="grid size-full place-items-center bg-secondary/60 bg-[linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] p-6 text-center"
    >
      <div className="flex max-w-72 flex-col items-center gap-2 rounded-2xl bg-card p-5 shadow-sm">
        <span className="grid size-11 place-items-center rounded-full bg-secondary text-muted-foreground">
          <GpsOffIcon />
        </span>
        <p className="font-semibold">{t("unavailable")}</p>
        <p className="text-[0.8125rem] text-muted-foreground">
          {t("unavailableHelp")}
        </p>
      </div>
    </div>
  )
}

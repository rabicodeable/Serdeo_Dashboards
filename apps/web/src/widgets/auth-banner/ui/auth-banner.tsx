import { cn } from "cn"
import { useTranslations } from "next-intl"

import { SuccessIcon, WhatsAppIcon } from "@serdeo/ui/icons"
import { Avatar } from "@serdeo/ui/patterns/person"
import { StatusBadge } from "@serdeo/ui/patterns/status-badge"
import { Logo } from "@/shared/ui"

const card =
  "rounded-2xl bg-card text-card-foreground shadow-2xl shadow-black/30 ring-1 ring-white/10"

const rows = [
  { id: "done", time: "9:00", tone: "green" },
  { id: "working", time: "11:30", tone: "violet" },
  { id: "next", time: "14:00", tone: "blue" },
] as const

/** The designed half of the sign-in and sign-up pages. Hidden on phones. */
export function AuthBanner() {
  const t = useTranslations("auth.banner")

  return (
    <aside className="relative isolate hidden flex-col justify-between gap-10 overflow-hidden bg-sidebar p-10 text-white lg:flex xl:p-14">
      <Backdrop />
      <Logo />
      <Scene />
      <div className="max-w-lg">
        <h2 className="text-3xl leading-tight font-semibold tracking-tight text-balance xl:text-4xl rtl:leading-snug rtl:tracking-normal">
          {t("title")}
        </h2>
        <p className="mt-3 text-base text-pretty text-sidebar-foreground">
          {t("text")}
        </p>
      </div>
    </aside>
  )
}

/** A teal light over a fine grid that fades out. */
const Backdrop = () => (
  <div aria-hidden="true" className="absolute inset-0 -z-10">
    <div className="absolute -start-1/4 -top-1/4 size-[46rem] rounded-full bg-primary/55 blur-[130px]" />
    <div className="absolute -end-1/4 -bottom-1/3 size-[38rem] rounded-full bg-[#1d4fa8]/45 blur-[130px]" />
    <div className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.07)_1px,transparent_1px)] mask-[radial-gradient(ellipse_at_center,black_20%,transparent_75%)] bg-size-[3rem_3rem]" />
  </div>
)

/** One job told in three cards: the day, the message, the money. Only a picture. */
function Scene() {
  const t = useTranslations("auth.banner")

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-108 w-full max-w-lg shrink-0"
    >
      <div className={cn(card, "absolute start-0 top-0 w-[82%] p-5")}>
        <p className="mb-2 text-base font-semibold">{t("today")}</p>
        <ul className="divide-y">
          {rows.map(({ id, time, tone }) => (
            <li key={id} className="flex items-center gap-3 py-3">
              <span className="w-11 text-[0.8125rem] text-muted-foreground tabular-nums">
                {time}
              </span>
              <Avatar name={t(`people.${id}`)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  {t(`jobs.${id}`)}
                </span>
                <span className="block truncate text-[0.8125rem] text-muted-foreground">
                  {t(`people.${id}`)}
                </span>
              </span>
              <StatusBadge tone={tone}>{t(`states.${id}`)}</StatusBadge>
            </li>
          ))}
        </ul>
      </div>

      <div className="absolute end-0 top-64 w-[62%] rounded-2xl rounded-se-sm bg-[#dcf8e3] p-3.5 text-sm text-[#12301f] shadow-2xl shadow-black/30">
        <p className="flex gap-2">
          <WhatsAppIcon filled className="text-[#128c4b]" />
          {t("message")}
        </p>
        <p className="mt-2.5 rounded-lg bg-white/80 py-2 text-center font-semibold text-[#0b5f58]">
          {t("link")}
        </p>
      </div>

      <div
        className={cn(
          card,
          "absolute start-4 bottom-0 flex items-center gap-3 py-3 ps-3 pe-5",
        )}
      >
        <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary">
          <SuccessIcon filled className="size-6" />
        </span>
        <span>
          <span className="block font-semibold">{t("paid")}</span>
          <span className="block text-[0.8125rem] text-muted-foreground">
            {t("paidNote")}
          </span>
        </span>
      </div>
    </div>
  )
}

"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"

import { Button } from "@serdeo/ui/components/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHandle,
  DialogTitle,
} from "@serdeo/ui/components/dialog"
import { LanguageIcon, SignOutIcon } from "@serdeo/ui/icons"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { Person } from "@serdeo/ui/patterns/person"
import { useSignOut } from "@/features/sign-out"
import { useLanguage } from "@/features/switch-language"
import { useSession } from "@/shared/auth"
import { useNavigation } from "../model/use-navigation"

/** Everything that does not fit in the bar: all pages, language and sign out. */
export function MoreSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const t = useTranslations("shell")
  const { user, business } = useSession()
  const { items } = useNavigation()
  const language = useLanguage()
  const signOut = useSignOut()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHandle />
        <DialogBody>
          <DialogTitle className="sr-only">{t("menu")}</DialogTitle>
          <Person name={user.name} note={business?.name ?? t("staff")} />
          <ul className="grid grid-cols-4 gap-x-1 gap-y-3">
            {items.map(({ id, href, label, active, icon: Glyph }) => (
              <li key={id}>
                <Link
                  href={href}
                  onClick={() => onOpenChange(false)}
                  aria-current={active ? "page" : undefined}
                  className="group flex flex-col items-center gap-1.5 rounded-xl py-1 text-center text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="grid size-13 place-items-center rounded-2xl bg-muted text-foreground transition-colors group-active:bg-accent group-aria-[current=page]:bg-primary group-aria-[current=page]:text-primary-foreground">
                    <Glyph filled={active} className="size-6" />
                  </span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex gap-2 border-t pt-4 *:flex-1">
            {language.others.map(({ locale, name }) => (
              <Button
                key={locale}
                lang={locale}
                variant="outline"
                onClick={() => language.change(locale)}
              >
                <LanguageIcon />
                {name}
              </Button>
            ))}
            <ActionButton
              variant="outline"
              pending={signOut.isPending}
              onClick={() => signOut.mutate()}
            >
              <SignOutIcon />
              {t("signOut")}
            </ActionButton>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

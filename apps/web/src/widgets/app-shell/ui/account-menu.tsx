"use client"

import { useTranslations } from "next-intl"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@serdeo/ui/components/dropdown-menu"
import { LanguageIcon, SignOutIcon } from "@serdeo/ui/icons"
import { Avatar } from "@serdeo/ui/patterns/person"
import { useSignOut } from "@/features/sign-out"
import { useLanguage } from "@/features/switch-language"
import { useSession } from "@/shared/auth"

export function AccountMenu() {
  const t = useTranslations("shell")
  const { user, business } = useSession()
  const language = useLanguage()
  const signOut = useSignOut()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-lg p-1.5 text-start transition-colors outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring max-lg:justify-center">
        <Avatar name={user.name} />
        <span className="min-w-0 max-lg:sr-only">
          <span className="block truncate font-medium text-white">
            {user.name}
          </span>
          <span className="block truncate text-[0.8125rem]">
            {business?.name ?? t("staff")}
          </span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-56">
        {language.others.map(({ locale, name }) => (
          <DropdownMenuItem
            key={locale}
            lang={locale}
            onClick={() => language.change(locale)}
          >
            <LanguageIcon />
            {name}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem onClick={() => signOut.mutate()}>
          <SignOutIcon />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

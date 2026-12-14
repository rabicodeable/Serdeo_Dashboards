"use client"

import { useTranslations } from "next-intl"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@serdeo/ui/components/dropdown-menu"
import { ChevronDownIcon, SignOutIcon } from "@serdeo/ui/icons"
import { Avatar } from "@serdeo/ui/patterns/person"
import { useSignOut } from "@/features/sign-out"
import { useSession } from "@/shared/auth"

/** Who is signed in, for which business. Sign out from here. */
export function AccountMenu() {
  const t = useTranslations("shell")
  const { user, business } = useSession()
  const signOut = useSignOut()
  const place = business?.name ?? t("staff")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-lg p-1 text-start transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted lg:pe-2">
        <Avatar name={user.name} />
        <span className="min-w-0 max-lg:sr-only">
          <span className="block max-w-40 truncate font-medium">
            {user.name}
          </span>
          <span className="block max-w-40 truncate text-xs text-muted-foreground">
            {place}
          </span>
        </span>
        <ChevronDownIcon className="size-4 text-muted-foreground max-lg:hidden" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col px-2 py-1.5">
            <span className="truncate text-sm font-semibold text-foreground">
              {user.name}
            </span>
            <span className="truncate font-normal">{place}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOut.mutate()}>
          <SignOutIcon />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

"use client"

import { LanguageIcon } from "@serdeo/ui/icons"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { useLanguage } from "../model/use-language"

export function LanguageSwitcher() {
  const { others, pending, change } = useLanguage()

  return others.map(({ locale, name }) => (
    <ActionButton
      key={locale}
      variant="ghost"
      lang={locale}
      pending={pending}
      onClick={() => change(locale)}
    >
      <LanguageIcon />
      {name}
    </ActionButton>
  ))
}

"use client"

import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { Separator } from "@serdeo/ui/components/separator"
import { ActionButton } from "@serdeo/ui/patterns/action-button"
import { signInWithGoogle } from "@/entities/account"
import { useAction } from "@/shared/api"
import { safeNext } from "@/shared/routes"

/** The button and the line under it. Used by sign-in and sign-up. */
export function GoogleSignIn({ next }: { next?: string }) {
  const t = useTranslations("auth")
  const router = useRouter()
  const { mutate, isPending, isSuccess } = useAction({
    mutationFn: signInWithGoogle,
    onSuccess: () => router.replace(safeNext(next)),
  })

  return (
    <div className="flex flex-col gap-5">
      <ActionButton
        variant="outline"
        pending={isPending || isSuccess}
        onClick={() => mutate()}
        className="h-11 w-full"
      >
        <GoogleMark />
        {t("google")}
      </ActionButton>
      <div className="flex items-center gap-3 text-[0.8125rem] text-muted-foreground">
        <Separator className="flex-1" />
        {t("or")}
        <Separator className="flex-1" />
      </div>
    </div>
  )
}

/** Google asks for its own colours. */
const GoogleMark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
    <path
      fill="#4285F4"
      d="M22.5 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2-1.9 3.2-4.7 3.2-8.1Z"
    />
    <path
      fill="#34A853"
      d="M12 23c3 0 5.5-1 7.3-2.6l-3.6-2.8c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.2v2.8A11 11 0 0 0 12 23Z"
    />
    <path
      fill="#FBBC05"
      d="M5.8 14.1a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.800l3.600-2.800Z"
    />
    <path
      fill="#EA4335"
      d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.200-3.100A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400Z"
    />
  </svg>
)

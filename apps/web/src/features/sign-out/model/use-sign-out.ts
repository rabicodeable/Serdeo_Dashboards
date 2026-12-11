"use client"

import { signOut } from "@/entities/account"
import { useAction } from "@/shared/api"
import { routes } from "@/shared/routes"

/** Loads the sign-in page fresh, so nothing of this account stays in memory. */
export const useSignOut = () =>
  useAction({
    mutationFn: signOut,
    onSuccess: () => window.location.assign(routes.signIn),
  })

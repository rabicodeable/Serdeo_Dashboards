import {
  signInResult,
  type forgotPasswordInput,
  type resetPasswordInput,
  type signInInput,
  type signUpInput,
  type verifyInput,
} from "@serdeo/contracts/auth"
import { z } from "zod"

import { api } from "@/shared/api"

const nothing = z.object({})

export const signIn = (body: z.output<typeof signInInput>) =>
  api(signInResult, "/auth/sign-in", { body })

export const signInWithGoogle = () =>
  api(signInResult, "/auth/google", { method: "POST" })

export const signUp = (body: z.output<typeof signUpInput>) =>
  api(signInResult, "/auth/sign-up", { body })

export const verifyCode = (body: z.output<typeof verifyInput>) =>
  api(signInResult, "/auth/verify", { body })

export const resendCode = () =>
  api(nothing, "/auth/resend-code", { method: "POST" })

export const forgotPassword = (body: z.output<typeof forgotPasswordInput>) =>
  api(nothing, "/auth/forgot-password", { body })

export const resetPassword = (body: z.output<typeof resetPasswordInput>) =>
  api(nothing, "/auth/reset-password", { body })

export const signOut = () => api(nothing, "/auth/sign-out", { method: "POST" })

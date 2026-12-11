import { expect, it } from "vitest"

import { can } from "./permissions"
import { roles } from "./roles"

const owner = { permissions: roles.owner, business: { readOnly: false } }
const admin = { permissions: roles.super_admin, business: null }

it("keeps the two roles apart", () => {
  expect(can(owner, "job.approve")).toBe(true)
  expect(can(owner, "platform.business.view")).toBe(false)
  expect(can(admin, "platform.business.manage")).toBe(true)
  expect(can(admin, "job.view")).toBe(false)
})

it("lets a read-only account look but not change", () => {
  const locked = { ...owner, business: { readOnly: true } }
  expect(can(locked, "job.view")).toBe(true)
  expect(can(locked, "job.manage")).toBe(false)
})

import { permissions, type Permission } from "./permissions"

const isPlatform = (permission: Permission) =>
  permission.startsWith("platform.")

/**
 * A new role is one more entry here. No screen changes.
 * The owner may do everything in the business, and Serdeo staff everything on the platform.
 */
export const roles = {
  super_admin: permissions.filter(isPlatform),
  owner: permissions.filter((permission) => !isPlatform(permission)),
} satisfies Record<string, readonly Permission[]>

export type Role = keyof typeof roles

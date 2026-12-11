import {
  importCheck,
  importResult,
  type ImportRow,
  type importInput,
} from "@serdeo/contracts/customer"
import { type z } from "zod"

import { api } from "@/shared/api"

/** Says what would happen to each row. Changes nothing. */
export const checkImport = (rows: ImportRow[]) =>
  api(importCheck, "/customers/import/check", { body: rows })

export const runImport = (body: z.input<typeof importInput>) =>
  api(importResult, "/customers/import", { body })
